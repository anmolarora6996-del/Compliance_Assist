"use client";

import type { FetchedCompany, FetchedSource } from "./types";

export interface FetchCompanyResult {
  ok: boolean;
  error?: string;
  message?: string;
  company?: FetchedCompany;
  sources?: FetchedSource[];
}

/**
 * Fetches company data from public sources (MCA via data.gov.in, NSE, BSE)
 * through the Supabase edge function, which runs server-side and avoids
 * browser CORS restrictions.
 */
export async function fetchCompanyByCin(cin: string): Promise<FetchCompanyResult> {
  try {
    const res = await fetch("/api/fetch-company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cin }),
    });

    const data = (await res.json()) as FetchCompanyResult;
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error || `Request failed with status ${res.status}`,
        sources: data.sources,
      };
    }
    return data;
  } catch (err) {
    return {
      ok: false,
      error: `Network error while fetching company data: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

/** Builds the payload for creating/updating a company record. */
export function companyPayload(company: FetchedCompany) {
  return {
    cin: company.cin,
    company_name: company.name || company.cin,
    company_type: company.companyType,
    status: company.companyStatus,
    roc: company.roc,
    roc_code: company.rocCode,
    incorporation_date: company.incorporationDate,
    registered_office: company.registeredOffice,
    authorized_capital: company.authorizedCapital,
    paidup_capital: company.paidupCapital,
    networth: company.networth,
    turnover: company.turnover,
    email: company.email,
    activity: company.activity,
    listing_status: company.companyStatus && /listed|listing/i.test(company.companyStatus) ? "Listed" : "Unlisted",
    data_sources: Object.fromEntries(
      (company.sources || []).map((s) => [s.name, s.status]),
    ),
    company_data: company.sources.reduce<Record<string, unknown>>((acc, s) => {
      acc[s.name] = s.data ?? { error: s.error };
      return acc;
    }, {}),
  };
}
