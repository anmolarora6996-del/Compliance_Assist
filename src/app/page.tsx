"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  ClipboardCheck,
  FileStack,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { EmptyState } from "@/components/EmptyState";
import { CinForm } from "@/components/CinForm";
import { StatusBadge } from "@/components/Badges";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import { computeStats, formatDate, cn } from "@/lib/utils";
import type { Company, ChecklistItem, ComplianceStatus } from "@/lib/types";

interface CompanyWithStats extends Company {
  score: number;
  nonCompliant: number;
  pending: number;
  total: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [checklists, setChecklists] = useState<ChecklistItem[]>([]);
  const [documents, setDocuments] = useState<{ company_id: string }[]>([]);
  const [profiles, setProfiles] = useState<{ full_name: string | null; role: string; email: string | null }[]>([]);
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
    setError(null);

    const [companiesRes, checklistsRes, docsRes, profilesRes] = await Promise.all([
      supabase.from("companies").select("*").order("created_at", { ascending: false }),
      supabase.from("audit_checklists").select("*"),
      supabase.from("audit_documents").select("company_id"),
      supabase
        .from("user_profiles")
        .select("full_name, role")
        .order("created_at", { ascending: true }),
    ]);

    const companiesData = (companiesRes.data ?? []) as Company[];
    setCompanies(companiesData);

    const checklistData = (checklistsRes.data ?? []) as ChecklistItem[];
    setChecklists(checklistData);

    setDocuments((docsRes.data ?? []) as { company_id: string }[]);

    const profileData = (profilesRes.data ?? []).map((p, i) => ({
      ...p,
      email: user?.email ?? null,
      index: i,
    })) as { full_name: string | null; role: string; email: string | null; index: number }[];
    setProfiles(profileData);

    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const companiesWithStats = useMemo(() => {
    return companies.map((c) => {
      const items = checklists.filter((i) => i.company_id === c.id);
      const stats = computeStats(items as ChecklistItem[]);
      return { ...c, score: stats.score, nonCompliant: stats.nonCompliant, pending: stats.pending, total: stats.total };
    });
  }, [companies, checklists]);

  const totals = useMemo(() => {
    const items = checklists as ChecklistItem[];
    const stats = computeStats(items);
    return {
      companies: companies.length,
      score: companies.length ? Math.round(companiesWithStats.reduce((s, c) => s + c.score, 0) / companies.length) : 0,
      nonCompliant: stats.nonCompliant,
      documents: documents.length,
    };
  }, [companies, checklists, documents, companiesWithStats]);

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
    <AppShell
      title="Audit Dashboard"
      subtitle={`Welcome back — ${user?.email ?? "team workspace"} · shared with your whole audit team`}
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {error ? (
          <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Building2 className="h-5 w-5" />}
            label="Companies"
            value={totals.companies}
            hint="Companies under audit"
            tone="brand"
          />
          <StatCard
            icon={<ClipboardCheck className="h-5 w-5" />}
            label="Avg. compliance"
            value={`${totals.score}%`}
            hint="Across all companies"
            tone="emerald"
          />
          <StatCard
            icon={<ShieldAlert className="h-5 w-5" />}
            label="Non-compliant"
            value={totals.nonCompliant}
            hint="Items flagged during audit"
            tone="rose"
          />
          <StatCard
            icon={<FileStack className="h-5 w-5" />}
            label="Documents"
            value={totals.documents}
            hint="Uploaded by the team"
            tone="amber"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">Companies under audit</h3>
                  <p className="text-xs text-slate-500">Add a company by CIN to fetch data and generate the checklist</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={load} className="btn-secondary !px-3" title="Refresh">
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
                    <Plus className="h-4 w-4" />
                    Add company
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="flex flex-col items-center gap-3 py-14 text-slate-400">
                  <RefreshCw className="h-7 w-7 animate-spin" />
                  <p className="text-sm font-medium">Loading companies…</p>
                </div>
              ) : companiesWithStats.length === 0 ? (
                <div className="px-6 py-6">
                  <EmptyState
                    icon={<Building2 className="h-7 w-7" />}
                    title="No companies yet"
                    description="Enter a company CIN to fetch its data from MCA, NSE and BSE and generate a comprehensive compliance checklist."
                    action={
                      <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
                        <Plus className="h-4 w-4" />
                        Add your first company
                      </button>
                    }
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-6 py-3 font-semibold">Company</th>
                        <th className="px-3 py-3 font-semibold">CIN</th>
                        <th className="px-3 py-3 font-semibold">Status</th>
                        <th className="px-3 py-3 font-semibold">Compliance</th>
                        <th className="px-3 py-3 font-semibold">Updated</th>
                        <th className="px-3 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {companiesWithStats.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5">
                            <Link href={`/companies/${c.id}`} className="font-semibold text-brand-700 hover:underline">
                              {c.company_name}
                            </Link>
                            <p className="text-xs text-slate-500">{c.company_type ?? "—"}</p>
                          </td>
                          <td className="px-3 py-3.5 font-mono text-xs text-slate-600">{c.cin}</td>
                          <td className="px-3 py-3.5">
                            <span className={cn("chip", c.status === "Active" ? "bg-emerald-50 text-emerald-700 ring-emerald-600/30" : "bg-slate-100 text-slate-600 ring-slate-500/30")}>
                              {c.status ?? "—"}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            {c.total === 0 ? (
                              <span className="text-xs text-slate-400">No checklist yet</span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                                  <div
                                    className={cn(
                                      "h-full rounded-full",
                                      c.score >= 80 ? "bg-emerald-500" : c.score >= 50 ? "bg-amber-500" : "bg-rose-500",
                                    )}
                                    style={{ width: `${c.score}%` }}
                                  />
                                </div>
                                <span className={cn("text-xs font-bold", c.score >= 80 ? "text-emerald-700" : c.score >= 50 ? "text-amber-700" : "text-rose-700")}>
                                  {c.score}%
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-3.5 text-xs text-slate-500">{formatDate(c.updated_at)}</td>
                          <td className="px-3 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDelete(c.id)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                              title="Delete company"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-brand-600" />
                <h3 className="font-bold text-slate-900">Team members</h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">People who can access this workspace</p>
              <ul className="mt-4 space-y-2">
                {profiles.map((p, i) => (
                  <li key={i} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">
                      {(p.full_name || p.email || "?").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{p.full_name || "Team member"}</p>
                      <p className="truncate text-xs text-slate-500">{p.email ?? "—"}</p>
                    </div>
                  </li>
                ))}
                {profiles.length === 0 ? (
                  <li className="rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500">No members registered yet.</li>
                ) : null}
              </ul>
            </div>

            <div className="card p-5">
              <h3 className="font-bold text-slate-900">How the audit works</h3>
              <ol className="mt-3 space-y-2.5 text-sm text-slate-600">
                {[
                  "Enter the company CIN — we fetch data from MCA, NSE and BSE",
                  "A comprehensive checklist is generated with relevant sections and rules",
                  "Upload minutes, registers and other documents as evidence",
                  "Mark each item and let Audit Assistant flag non-compliance",
                ].map((step, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <CinForm open={modalOpen} onClose={() => setModalOpen(false)} onSaved={() => load()} />
    </AppShell>
  );
}
