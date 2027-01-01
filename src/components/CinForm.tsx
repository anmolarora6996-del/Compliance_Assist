"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, Building2, CheckCircle2, XCircle, Upload, AlertCircle, Save } from "lucide-react";
import { Modal } from "./Modal";
import { fetchCompanyByCin, companyPayload } from "@/lib/company-data";
import { getSupabase } from "@/lib/supabase/client";
import { isValidCin, normalizeCin, formatNumber, formatDate, cn } from "@/lib/utils";
import type { FetchedCompany } from "@/lib/types";

export function CinForm({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (companyId: string) => void;
}) {
  const router = useRouter();
  const [cin, setCin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<FetchedCompany | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setCin("");
    setError(null);
    setMessage(null);
    setResult(null);
    setLoading(false);
    setSaving(false);
  };

  const close = () => {
    if (saving) return;
    reset();
    onClose();
  };

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidCin(cin)) {
      setError("Enter a valid 21-character CIN, e.g. U29100DL1980PLC037562.");
      setResult(null);
      return;
    }

    setLoading(true);
    setResult(null);
    setMessage(null);
    const res = await fetchCompanyByCin(normalizeCin(cin));
    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Could not fetch company data. You can still add the company and enter details manually.");
      return;
    }
    setMessage(res.message ?? null);
    setResult(res.company ?? null);
  };

  const save = async () => {
    if (!result) return;
    const supabase = getSupabase();
    if (!supabase) {
      setError("Backend not configured. Check NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      return;
    }

    setSaving(true);
    const payload = companyPayload(result);
    const { data, error: dbError } = await supabase
      .from("companies")
      .upsert({ ...payload, cin: result.cin }, { onConflict: "cin" })
      .select("id")
      .single();

    setSaving(false);
    if (dbError) {
      setError(`Could not save the company: ${dbError.message}`);
      return;
    }

    reset();
    onClose();
    if (data?.id) {
      router.push(`/companies/${data.id}`);
      onSaved(data.id);
    }
  };

  return (
    <Modal open={open} title="Add a company by CIN" onClose={close} size="lg">
      <form onSubmit={search} className="space-y-4">
        <div>
          <label className="label" htmlFor="cin">
            Company Identification Number (CIN)
          </label>
          <div className="flex gap-2">
            <input
              id="cin"
              value={cin}
              onChange={(e) => setCin(e.target.value.toUpperCase())}
              placeholder="U29100DL1980PLC037562"
              className="input flex-1 font-mono tracking-wide"
              autoFocus
            />
            <button type="submit" disabled={loading || !cin.trim()} className="btn-primary">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Fetching
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Fetch data
                </>
              )}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            We fetch company data from public sources — MCA (data.gov.in), NSE and BSE — and prepare the compliance checklist automatically.
          </p>
        </div>

        {error ? (
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        {loading ? (
          <div className="card flex flex-col items-center gap-3 py-10 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
            <p className="text-sm font-medium">Querying MCA, NSE and BSE sources…</p>
          </div>
        ) : null}

        {result && !loading ? (
          <div className="animate-fade-in space-y-4">
            {/* Source status */}
            <div className="grid gap-2 sm:grid-cols-3">
              {result.sources.map((s) => (
                <div
                  key={s.name}
                  className={cn(
                    "rounded-xl px-3.5 py-3 ring-1",
                    s.status === "ok"
                      ? "bg-emerald-50 ring-emerald-200"
                      : "bg-slate-50 ring-slate-200",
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
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500">
                      {s.error}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {message ? (
              <div
                className={cn(
                  "rounded-xl px-3.5 py-3 text-sm ring-1",
                  /No public MCA record/i.test(message)
                    ? "bg-amber-50 text-amber-800 ring-amber-200"
                    : "bg-emerald-50 text-emerald-800 ring-emerald-200",
                )}
              >
                {message}
              </div>
            ) : null}

            {/* Profile preview */}
            <div className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{result.name}</p>
                  <p className="font-mono text-xs text-slate-500">CIN: {result.cin}</p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-px bg-slate-100 sm:grid-cols-3">
                {[
                  ["Status", result.companyStatus],
                  ["Type", result.companyType],
                  ["RoC", result.roc],
                  ["Incorporation", formatDate(result.incorporationDate)],
                  ["Authorised capital", formatNumber(result.authorizedCapital)],
                  ["Paid-up capital", formatNumber(result.paidupCapital)],
                  ["Net worth", formatNumber(result.networth)],
                  ["Turnover", formatNumber(result.turnover)],
                  ["Activity", result.activity],
                ].map(([label, value]) => (
                  <div key={label} className="bg-white px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {label}
                    </dt>
                    <dd className="mt-0.5 truncate text-sm text-slate-800">{value ?? "—"}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={reset} className="btn-secondary">
                Search another CIN
              </button>
              <button type="button" onClick={save} disabled={saving} className="btn-primary">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save & open compliance checklist
                  </>
                )}
              </button>
            </div>
          </div>
        ) : null}

        {!result && !loading ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
            Enter a CIN and press “Fetch data” to pull the company profile from public sources.
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
