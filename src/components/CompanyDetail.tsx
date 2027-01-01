"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  ClipboardCheck,
  FileStack,
  ShieldAlert,
  RefreshCw,
  Loader2,
  CheckCircle2,
  XCircle,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { ComplianceChecklist } from "./ComplianceChecklist";
import { DocumentManager } from "./DocumentManager";
import { FindingsPanel } from "./FindingsPanel";
import { fetchCompanyByCin, companyPayload } from "@/lib/company-data";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import { formatDate, formatNumber, cn } from "@/lib/utils";
import type { Company, ChecklistItem, AuditDocument, FetchedSource } from "@/lib/types";

type Tab = "overview" | "compliance" | "documents" | "findings";

const TABS: { id: Tab; label: string; icon: typeof Building2 }[] = [
  { id: "overview", label: "Overview", icon: Building2 },
  { id: "compliance", label: "Compliance Checklist", icon: ClipboardCheck },
  { id: "documents", label: "Documents", icon: FileStack },
  { id: "findings", label: "Findings", icon: ShieldAlert },
];

export function CompanyDetail({ company }: { company: Company }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [documents, setDocuments] = useState<AuditDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refetching, setRefetching] = useState(false);
  const [refetchMsg, setRefetchMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    company_name: "",
    company_type: "",
    status: "",
    listing_status: "",
    fy_end: "",
    agm_date: "",
    registered_office: "",
  });

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [itemsRes, docsRes] = await Promise.all([
      supabase.from("audit_checklists").select("*").eq("company_id", company.id),
      supabase.from("audit_documents").select("*").eq("company_id", company.id),
    ]);
    setItems((itemsRes.data ?? []) as ChecklistItem[]);
    setDocuments((docsRes.data ?? []) as AuditDocument[]);
    setLoading(false);
  }, [company.id]);

  useEffect(() => {
    load();
  }, [load]);

  const sources: FetchedSource[] = useMemo(() => {
    const data = company.company_data ?? {};
    return Object.entries(data).map(([name, value]) => {
      const v = value as { error?: string } | unknown;
      const hasError = v != null && typeof v === "object" && "error" in v;
      return {
        name,
        status: hasError ? "error" : "ok",
        error: hasError ? (v as { error: string }).error : undefined,
      };
    });
  }, [company.company_data]);

  const refetch = async () => {
    setRefetching(true);
    setRefetchMsg(null);
    const res = await fetchCompanyByCin(company.cin);
    if (res.ok && res.company) {
      const supabase = getSupabase();
      if (supabase) {
        await supabase.from("companies").update(companyPayload(res.company)).eq("id", company.id);
        setRefetchMsg("Company data refreshed from public sources.");
      } else {
        setRefetchMsg("Data fetched, but the backend is not configured to save it.");
      }
    } else {
      setRefetchMsg(res.error || "Re-fetch failed.");
    }
    setRefetching(false);
  };

  const startEdit = () => {
    setForm({
      company_name: company.company_name ?? "",
      company_type: company.company_type ?? "",
      status: company.status ?? "",
      listing_status: company.listing_status ?? "",
      fy_end: company.fy_end ?? "",
      agm_date: company.agm_date ?? "",
      registered_office: company.registered_office ?? "",
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error: dbError } = await supabase
      .from("companies")
      .update({
        company_name: form.company_name || company.company_name,
        company_type: form.company_type || null,
        status: form.status || null,
        listing_status: form.listing_status || null,
        fy_end: form.fy_end || null,
        agm_date: form.agm_date || null,
        registered_office: form.registered_office || null,
      })
      .eq("id", company.id);
    if (dbError) setRefetchMsg(`Could not save: ${dbError.message}`);
    setEditing(false);
  };

  const profileRows: [string, string | null][] = [
    ["CIN", company.cin],
    ["Company name", company.company_name],
    ["Type", company.company_type],
    ["Status", company.status],
    ["Registrar (RoC)", company.roc],
    ["Incorporation", formatDate(company.incorporation_date)],
    ["Registered office", company.registered_office],
    ["Authorised capital", formatNumber(company.authorized_capital)],
    ["Paid-up capital", formatNumber(company.paidup_capital)],
    ["Net worth", formatNumber(company.networth)],
    ["Turnover", formatNumber(company.turnover)],
    ["Activity", company.activity],
    ["Listing status", company.listing_status],
    ["AGM date", formatDate(company.agm_date)],
    ["Financial year end", formatDate(company.fy_end)],
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-700/30">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{company.company_name}</h1>
              <p className="font-mono text-sm text-slate-500">CIN: {company.cin}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className={cn(
                  "chip",
                  company.status === "Active"
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-600/30"
                    : "bg-slate-100 text-slate-600 ring-slate-500/30",
                )}>
                  {company.status ?? "—"}
                </span>
                <span className="chip bg-brand-50 text-brand-700 ring-brand-600/30">
                  {company.listing_status ?? "Unlisted"}
                </span>
                <span className="chip bg-slate-100 text-slate-600 ring-slate-500/30">{company.roc ?? "—"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={refetch} disabled={refetching} className="btn-secondary">
              {refetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Re-fetch data
            </button>
          </div>
        </div>

        {refetchMsg ? (
          <p className="mt-4 text-sm text-slate-600">{refetchMsg}</p>
        ) : null}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl bg-slate-200/70 p-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors",
                tab === t.id
                  ? "bg-white text-brand-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center gap-3 py-16 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-sm font-medium">Loading workspace…</span>
        </div>
      ) : (
        <>
          {tab === "overview" ? (
            <div className="space-y-6">
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                  <h3 className="font-bold text-slate-900">Company profile</h3>
                  {!editing ? (
                    <button type="button" onClick={startEdit} className="btn-secondary !py-1.5">
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEditing(false)} className="btn-secondary !py-1.5">
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                      <button type="button" onClick={saveEdit} className="btn-primary !py-1.5">
                        <Save className="h-3.5 w-3.5" />
                        Save
                      </button>
                    </div>
                  )}
                </div>

                {!editing ? (
                  <dl className="grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
                    {profileRows.map(([label, value]) => (
                      <div key={label} className="bg-white px-5 py-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          {label}
                        </dt>
                        <dd className="mt-1 break-words text-sm text-slate-800">{value || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <div className="grid gap-4 p-6 sm:grid-cols-2">
                    {[
                      ["company_name", "Company name"],
                      ["company_type", "Type"],
                      ["status", "Status"],
                      ["listing_status", "Listing status"],
                      ["fy_end", "Financial year end (YYYY-MM-DD)"],
                      ["agm_date", "AGM date (YYYY-MM-DD)"],
                      ["registered_office", "Registered office"],
                    ].map(([key, label]) => (
                      <div key={key as string}>
                        <label className="label">{label}</label>
                        <input
                          value={(form as Record<string, string>)[key as string] ?? ""}
                          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                          className="input"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card overflow-hidden">
                <div className="border-b border-slate-100 px-6 py-4">
                  <h3 className="font-bold text-slate-900">Data sources</h3>
                  <p className="text-xs text-slate-500">Company data fetched from public sources for this CIN</p>
                </div>
                <div className="grid gap-3 p-6 sm:grid-cols-2 lg:grid-cols-3">
                  {sources.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No source data recorded. Use <b className="text-slate-700">Re-fetch data</b> to pull fresh data from MCA, NSE and BSE.
                    </p>
                  ) : (
                    sources.map((s) => (
                      <div
                        key={s.name}
                        className={cn(
                          "rounded-xl px-4 py-3 ring-1",
                          s.status === "ok" ? "bg-emerald-50 ring-emerald-200" : "bg-slate-50 ring-slate-200",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          {s.status === "ok" ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-slate-400" />
                          )}
                          <p className="text-xs font-bold text-slate-700">{s.name}</p>
                        </div>
                        {s.status === "ok" ? (
                          <p className="mt-1 text-[11px] text-emerald-700">Data available</p>
                        ) : (
                          <p className="mt-1 text-[11px] leading-snug text-slate-500">
                            {s.error ?? "Source unavailable"}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {tab === "compliance" ? (
            <ComplianceChecklist
              companyId={company.id}
              company={company}
              documents={documents}
              onChanged={load}
            />
          ) : null}

          {tab === "documents" ? (
            <div id="documents">
              <DocumentManager companyId={company.id} onChanged={load} />
            </div>
          ) : null}

          {tab === "findings" ? (
            <FindingsPanel company={company} items={items} />
          ) : null}
        </>
      )}
    </div>
  );
}
