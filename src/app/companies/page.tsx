"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Plus, Loader2, Trash2, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { CinForm } from "@/components/CinForm";
import { getSupabase } from "@/lib/supabase/client";
import { formatDate, cn } from "@/lib/utils";
import type { Company } from "@/lib/types";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setError("Backend not configured. Set Supabase environment variables and deploy.");
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase.from("companies").select("*").order("created_at", { ascending: false });
    setCompanies((data ?? []) as Company[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error: deleteError } = await supabase.from("companies").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await load();
  };

  return (
    <AppShell title="Companies" subtitle="All companies under audit in this workspace">
      <div className="mx-auto max-w-5xl space-y-5">
        {error ? (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">{companies.length} company{companies.length !== 1 ? "s" : ""}</p>
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add company by CIN
          </button>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-16 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-sm font-medium">Loading companies…</span>
          </div>
        ) : companies.length === 0 ? (
          <EmptyState
            icon={<Building2 className="h-7 w-7" />}
            title="No companies yet"
            description="Enter a company CIN to fetch data from MCA, NSE and BSE and generate the compliance checklist."
            action={
              <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add your first company
              </button>
            }
          />
        ) : (
          <div className="card divide-y divide-slate-100">
            {companies.map((c) => (
              <div key={c.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/companies/${c.id}`} className="font-semibold text-slate-900 hover:text-brand-600">
                    {c.company_name}
                  </Link>
                  <p className="font-mono text-xs text-slate-500">{c.cin} · {c.company_type ?? "—"}</p>
                </div>
                <span className={cn(
                  "chip",
                  c.status === "Active" ? "bg-emerald-50 text-emerald-700 ring-emerald-600/30" : "bg-slate-100 text-slate-600 ring-slate-500/30",
                )}>
                  {c.status ?? "—"}
                </span>
                <span className="hidden text-xs text-slate-500 sm:block">{formatDate(c.updated_at)}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <CinForm open={modalOpen} onClose={() => setModalOpen(false)} onSaved={() => load()} />
    </AppShell>
  );
}
