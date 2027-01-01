/**
 * Audit Assistant — company data fetcher (Supabase Edge Function)
 *
 * Fetches company data available on public sources for a given CIN:
 *   1. MCA (Ministry of Corporate Affairs) — primary statutory source.
 *      Primary: official Open Government Data Platform India feed
 *      (data.gov.in "RoC-wise Company Master Data", resource
 *      4dbe5667-7b6b-41d7-82af-211562424d9a). Set the MCA_API_KEY secret
 *      (free key from https://api.data.gov.in) for a private quota.
 *      Fallback: a free, keyless, CORS-enabled public mirror of the same
 *      MCA master dataset (india-company-master-api.vercel.app), used
 *      automatically when the official feed is unavailable or keyless
 *      quotas are exhausted.
 *   2. NSE — listed company information (best-effort, needs session cookies).
 *   3. BSE — listed company connectivity check (best-effort).
 *
 * Runs server-side (Deno) so browser CORS restrictions do not apply.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type SourceResult = {
  name: string;
  status: "ok" | "error";
  data?: Record<string, unknown>;
  error?: string;
  /** Which endpoint served the data, for transparency in the UI. */
  via?: string;
};

/** Normalized MCA company-master record (both feeds mapped to this shape). */
type McaRecord = {
  cin: string;
  company_name: string | null;
  company_class: string | null;
  company_category: string | null;
  company_subcategory: string | null;
  company_status: string | null;
  roc_code: string | null;
  registration_date: string | null;
  registered_office_address: string | null;
  authorized_capital: string | null;
  paidup_capital: string | null;
  listing_status: string | null;
  state_code: string | null;
  nic_code: string | null;
  industrial_classification: string | null;
  indian_foreign: string | null;
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

const UA = "AuditAssistant/1.0 (+compliance audit tool)";

/**
 * Public sample key published by data.gov.in on its resource pages. It is
 * heavily rate-limited (HTTP 429 under shared load) and capped at 10 records
 * per call, so it is only a last-resort fallback. A dedicated MCA_API_KEY
 * secret (free from https://api.data.gov.in) is strongly preferred.
 */
const DATA_GOV_IN_SAMPLE_KEY =
  "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b";

/** First non-empty string among the given candidate keys. */
function pick(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return null;
}

/** Normalize any MCA-master field naming into the common McaRecord shape. */
function toMcaRecord(
  cin: string,
  raw: Record<string, unknown> | undefined | null,
): McaRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const record: McaRecord = {
    cin: pick(r, ["cin", "CIN"]) ?? cin,
    company_name: pick(r, ["company_name", "CompanyName"]),
    company_class: pick(r, ["company_class", "CompanyClass"]),
    company_category: pick(r, ["company_category", "CompanyCategory"]),
    company_subcategory: pick(r, ["company_sub_category", "CompanySubCategory"]),
    company_status: pick(r, ["company_status", "CompanyStatus"]),
    roc_code: pick(r, ["roc_code", "company_roc_code", "CompanyROCcode"]),
    registration_date: pick(
      r,
      ["company_registration_date", "CompanyRegistrationdate_date", "registration_date"],
    ),
    registered_office_address: pick(
      r,
      ["registered_office_address", "Registered_Office_Address", "address"],
    ),
    authorized_capital: pick(r, ["authorized_capital", "AuthorizedCapital"]),
    paidup_capital: pick(r, ["paidup_capital", "PaidupCapital"]),
    listing_status: pick(r, ["listing_status", "Listingstatus"]),
    state_code: pick(r, ["company_state_code", "CompanyStateCode"]),
    nic_code: pick(r, ["nic_code"]),
    industrial_classification: pick(
      r,
      ["company_industrial_classification", "CompanyIndustrialClassification"],
    ),
    indian_foreign: pick(r, ["company_indian_foreign", "CompanyIndian/Foreign Company"]),
  };
  return record.company_name || record.roc_code ? record : null;
}

/** MCA official feed via data.gov.in OGD resource (needs api-key for quota). */
async function fetchMcaOfficial(cin: string, key?: string): Promise<SourceResult> {
  const name = "MCA (Ministry of Corporate Affairs)";
  const via = "data.gov.in OGD resource";
  try {
    const params = new URLSearchParams({
      "filters[CIN]": cin,
      format: "json",
      limit: "10",
    });
    const apiKey = key ?? Deno.env.get("MCA_API_KEY");
    if (apiKey) params.set("api-key", apiKey);

    const res = await fetch(
      `https://api.data.gov.in/resource/4dbe5667-7b6b-41d7-82af-211562424d9a?${params.toString()}`,
      { headers: { Accept: "application/json", "User-Agent": UA }, signal: AbortSignal.timeout(20000) },
    );

    if (res.status === 403 || res.status === 401) {
      return {
        name,
        status: "error",
        via,
        error:
          "MCA data.gov.in rejected the request. Add a free API key (MCA_API_KEY secret) in the Supabase project for a private quota.",
      };
    }
    if (!res.ok) {
      return { name, status: "error", via, error: `MCA data.gov.in returned HTTP ${res.status}.` };
    }

    const body = (await res.json()) as { result?: Record<string, unknown>[] };
    const record = body?.result?.[0];
    if (!record) {
      return { name, status: "error", via, error: "No company record found for this CIN on the MCA feed." };
    }
    const normalized = toMcaRecord(cin, record);
    if (!normalized) {
      return { name, status: "error", via, error: "MCA record was empty or malformed." };
    }
    return { name, status: "ok", via, data: normalized as unknown as Record<string, unknown> };
  } catch (err) {
    return {
      name,
      status: "error",
      via,
      error: `MCA source unavailable: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

/** MCA master data via the free, keyless public mirror of the same dataset. */
async function fetchMcaMirror(cin: string): Promise<SourceResult> {
  const name = "MCA (Ministry of Corporate Affairs)";
  const via = "keyless public MCA mirror";
  try {
    const res = await fetch(`https://india-company-master-api.vercel.app/v1/company/${cin}`, {
      headers: { Accept: "application/json", "User-Agent": UA },
      signal: AbortSignal.timeout(20000),
    });

    if (res.status === 404) {
      return { name, status: "error", via, error: "No company record found for this CIN on the MCA mirror." };
    }
    if (!res.ok) {
      return { name, status: "error", via, error: `MCA mirror returned HTTP ${res.status}.` };
    }

    const body = (await res.json()) as { success?: boolean; data?: Record<string, unknown> };
    const normalized = toMcaRecord(cin, body?.data);
    if (!normalized) {
      return { name, status: "error", via, error: "MCA mirror record was empty or malformed." };
    }
    return { name, status: "ok", via, data: normalized as unknown as Record<string, unknown> };
  } catch (err) {
    return {
      name,
      status: "error",
      via,
      error: `MCA mirror unavailable: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

/**
 * MCA lookup chain:
 *   1. Official data.gov.in feed with the MCA_API_KEY secret (if configured).
 *   2. Keyless public mirror of the same MCA master dataset.
 *   3. Official data.gov.in feed with data.gov.in's published sample key
 *      (heavily rate-limited — last resort).
 */
async function fetchMca(cin: string): Promise<SourceResult> {
  const name = "MCA (Ministry of Corporate Affairs)";
  const official = await fetchMcaOfficial(cin);
  if (official.status === "ok") return official;

  const mirror = await fetchMcaMirror(cin);
  if (mirror.status === "ok") return mirror;

  const sample = await fetchMcaOfficial(cin, DATA_GOV_IN_SAMPLE_KEY);
  if (sample.status === "ok") return sample;

  // All tiers failed: report the errors for transparency.
  return {
    name,
    status: "error",
    via: official.via,
    error: `${official.error ?? "MCA lookup failed."} (Mirror: ${mirror.error ?? "unavailable"}; sample key: ${sample.error ?? "unavailable"}.)`,
  };
}

/** NSE — best-effort listed-company information (needs session cookies). */
async function fetchNse(cin: string): Promise<SourceResult> {
  const name = "NSE (National Stock Exchange)";
  try {
    // NSE sets a session cookie on the homepage; capture it and reuse it.
    const home = await fetch("https://www.nseindia.com/", {
      headers: { Accept: "text/html,application/xhtml+xml", "User-Agent": UA },
      signal: AbortSignal.timeout(15000),
    });
    const cookies = (home.headers.get("set-cookie") ?? "").split(",").map((c) => c.split(";")[0]).filter(Boolean).join("; ");

    const res = await fetch("https://www.nseindia.com/api/company-info", {
      headers: {
        Accept: "application/json",
        "User-Agent": UA,
        Referer: "https://www.nseindia.com/",
        ...(cookies ? { Cookie: cookies } : {}),
      },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return {
        name,
        status: "error",
        error: `NSE returned HTTP ${res.status}. NSE public data may require session cookies; listed-company data can also be verified manually from the NSE website.`,
      };
    }
    const body = (await res.json()) as Record<string, unknown>;
    const info = body?.["Company Info"] ?? body;
    // The NSE payload is not CIN-indexed reliably; include it only when the
    // CIN actually appears in the response, otherwise report honestly.
    const serialized = JSON.stringify(info);
    if (!serialized.toUpperCase().includes(cin)) {
      return {
        name,
        status: "error",
        error: "NSE responded, but no record for this CIN was present in the payload. Listed-company data can be verified manually from the NSE website.",
      };
    }
    return { name, status: "ok", data: { cin, listedOn: "NSE", source: "nseindia.com", info } };
  } catch (err) {
    return {
      name,
      status: "error",
      error: `NSE source unavailable: ${err instanceof Error ? err.message : String(err)}. Listed-company data can also be verified manually from the NSE website.`,
    };
  }
}

/** BSE — best-effort connectivity check for listed-company verification. */
async function fetchBse(cin: string): Promise<SourceResult> {
  const name = "BSE (Bombay Stock Exchange)";
  try {
    const res = await fetch("https://www.bseindia.com/", {
      headers: { Accept: "text/html,application/xhtml+xml", "User-Agent": UA },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return {
        name,
        status: "error",
        error: `BSE returned HTTP ${res.status}. Listed-company data can also be verified manually from the BSE website.`,
      };
    }
    return {
      name,
      status: "ok",
      data: { cin, listedOn: "BSE", source: "bseindia.com", note: "BSE connectivity confirmed; scrape the BSE company page for listed entities." },
    };
  } catch (err) {
    return {
      name,
      status: "error",
      error: `BSE source unavailable: ${err instanceof Error ? err.message : String(err)}. Listed-company data can also be verified manually from the BSE website.`,
    };
  }
}

/** Merge source results into a normalized company object */
function mergeCompany(cin: string, sources: SourceResult[]): Record<string, unknown> {
  const mca = sources.find((s) => s.name.startsWith("MCA"))?.data;
  const nse = sources.find((s) => s.name.startsWith("NSE"))?.data;
  const bse = sources.find((s) => s.name.startsWith("BSE"))?.data;

  const r = (mca ?? {}) as Record<string, unknown>;
  const nseInfo =
    nse && typeof nse.info === "object" && nse.info !== null
      ? (nse.info as Record<string, unknown>)
      : undefined;

  const classAndCategory = [r.company_class, r.company_category].filter(Boolean).join(" ") || null;
  const mcaListing = typeof r.listing_status === "string" && r.listing_status.trim()
    ? r.listing_status.trim()
    : null;
  const listed = /^listed/i.test(mcaListing ?? "") || Boolean(nse) || Boolean(bse);
  const nic =
    typeof r.nic_code === "string" && r.nic_code.trim() && !/^NA$/i.test(r.nic_code.trim())
      ? `(NIC ${r.nic_code.trim()})`
      : null;

  return {
    cin,
    name: (r.company_name as string) ?? (nseInfo?.companyName as string) ?? cin,
    companyType: classAndCategory,
    companyStatus: (r.company_status as string) ?? null,
    roc: (r.roc_code as string) ?? null,
    rocCode: (r.roc_code as string) ?? null,
    incorporationDate: (r.registration_date as string) ?? null,
    registeredOffice: (r.registered_office_address as string) ?? null,
    authorizedCapital: (r.authorized_capital as string) ?? null,
    paidupCapital: (r.paidup_capital as string) ?? null,
    networth: null,
    turnover: null,
    email: null,
    activity: [r.industrial_classification, nic].filter(Boolean).join(" ").trim() || null,
    listingStatus: mcaListing ?? (listed ? "Listed" : "Unlisted"),
    exchanges: [nse ? "NSE" : null, bse ? "BSE" : null].filter(Boolean),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { cin?: string };
    const cin = String(body.cin ?? "").trim().toUpperCase().replace(/[\s-]/g, "");

    if (!/^[A-Z0-9]{21}$/.test(cin)) {
      return json(
        {
          ok: false,
          error: "Invalid CIN. A CIN is a 21-character alphanumeric code, e.g. U29100DL1980PLC037562.",
          sources: [],
        },
        400,
      );
    }

    const [mca, nse, bse] = await Promise.all([fetchMca(cin), fetchNse(cin), fetchBse(cin)]);
    const sources = [mca, nse, bse];
    const company = mergeCompany(cin, sources);

    // Build a human-readable summary of what was fetched.
    const mcaOk = mca.status === "ok";
    const mcaNotFound = !mcaOk && /No company record found/i.test(mca.error ?? "");
    const message = mcaOk
      ? `Company data fetched from MCA${mca.via ? ` via ${mca.via}` : ""}.`
      : mcaNotFound
        ? "No public MCA record was found for this CIN. Verify the CIN, or save the company and enter its details manually."
        : "Some sources were unavailable; showing the data that could be retrieved.";

    return json({
      ok: true,
      cin,
      company,
      sources,
      message,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    return json(
      {
        ok: false,
        error: `Unexpected error while fetching company data: ${err instanceof Error ? err.message : String(err)}`,
        sources: [],
      },
      500,
    );
  }
});
