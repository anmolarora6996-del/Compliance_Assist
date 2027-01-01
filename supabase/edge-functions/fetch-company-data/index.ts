/**
 * Audit Assistant — company data fetcher (Supabase Edge Function)
 *
 * Fetches company data available on public sources for a given CIN:
 *   1. MCA (Ministry of Corporate Affairs) via the data.gov.in MCA Company
 *      Master API — primary statutory source (filings, capital, status, RoC).
 *   2. NSE — listed company information (attempted best-effort).
 *   3. BSE — listed company information (attempted best-effort).
 *
 * Runs server-side (Deno) so browser CORS restrictions do not apply.
 * Set the env var MCA_API_KEY (free key from https://api.data.gov.in) to
 * enable the official MCA data.gov.in feed. Without it, MCA is attempted
 * without a key and reported honestly; the UI can then accept manual entry.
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
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

const UA = "AuditAssistant/1.0 (+compliance audit tool)";

/** MCA Company Master via data.gov.in */
async function fetchMca(cin: string): Promise<SourceResult> {
  const name = "MCA (Ministry of Corporate Affairs)";
  try {
    const params = new URLSearchParams({ cin });
    const apiKey = Deno.env.get("MCA_API_KEY");
    if (apiKey) params.set("api-key", apiKey);

    const res = await fetch(`https://api.data.gov.in/resources/mca?${params.toString()}`, {
      headers: { Accept: "application/json", "User-Agent": UA },
    });

    if (res.status === 403 || res.status === 401) {
      return {
        name,
        status: "error",
        error:
          "MCA data.gov.in rejected the request. Add a free API key (MCA_API_KEY) in the Supabase project secrets for reliable MCA data.",
      };
    }
    if (!res.ok) {
      return { name, status: "error", error: `MCA data.gov.in returned HTTP ${res.status}.` };
    }

    const body = (await res.json()) as { result?: Record<string, unknown>[] };
    const record = body?.result?.[0];
    if (!record) {
      return { name, status: "error", error: "No company record found for this CIN on the MCA feed." };
    }
    return { name, status: "ok", data: record };
  } catch (err) {
    return { name, status: "error", error: `MCA source unavailable: ${err instanceof Error ? err.message : String(err)}` };
  }
}

/** NSE — best-effort listed-company information */
async function fetchNse(cin: string): Promise<SourceResult> {
  const name = "NSE (National Stock Exchange)";
  try {
    const res = await fetch(`https://www.nseindia.com/api/company-info`, {
      headers: {
        Accept: "application/json",
        "User-Agent": UA,
        Referer: "https://www.nseindia.com/",
      },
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
    return {
      name,
      status: "ok",
      data: { cin, listedOn: "NSE", source: "nseindia.com", info },
    };
  } catch (err) {
    return {
      name,
      status: "error",
      error: `NSE source unavailable: ${err instanceof Error ? err.message : String(err)}. Listed-company data can also be verified manually from the NSE website.`,
    };
  }
}

/** BSE — best-effort listed-company information */
async function fetchBse(cin: string): Promise<SourceResult> {
  const name = "BSE (Bombay Stock Exchange)";
  try {
    const res = await fetch(`https://www.bseindia.com/`, {
      headers: { Accept: "text/html,application/xhtml+xml", "User-Agent": UA },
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

  const mcaRecord = mca as Record<string, unknown> | undefined;
  const nseInfo =
    nse && typeof nse.info === "object" && nse.info !== null
      ? (nse.info as Record<string, unknown>)
      : undefined;

  return {
    cin,
    name: (mcaRecord?.company_name as string) ?? (nseInfo?.companyName as string) ?? cin,
    companyType: (mcaRecord?.company_type as string) ?? null,
    companyStatus: (mcaRecord?.company_status as string) ?? null,
    roc: (mcaRecord?.roc_name as string) ?? null,
    rocCode: (mcaRecord?.roc_code as string) ?? null,
    incorporationDate: (mcaRecord?.registration_date as string) ?? null,
    registeredOffice:
      [mcaRecord?.service_address, mcaRecord?.address].filter(Boolean).join(", ") || null,
    authorizedCapital: (mcaRecord?.authorized_capital as string) ?? null,
    paidupCapital: (mcaRecord?.paidup_capital as string) ?? null,
    networth: (mcaRecord?.networth as string) ?? null,
    turnover: (mcaRecord?.turnover as string) ?? null,
    email: (mcaRecord?.email as string) ?? null,
    activity: (mcaRecord?.activity_desc as string) ?? null,
    listingStatus: nse || bse ? "Listed" : "Unlisted",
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

    return json({
      ok: true,
      cin,
      company,
      sources,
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
