"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  MinusCircle,
  Search,
  CalendarDays,
  FileText,
  Save,
} from "lucide-react";
import { CHECKLIST_CATEGORIES, CHECKLIST_RULES } from "@/lib/compliance-checklist";
import { getSupabase } from "@/lib/supabase/client";
import {
  computeStats,
  formatDate,
  addDays,
  cn,
} from "@/lib/utils";
import { StatusBadge, SeverityBadge, SourceBadge } from "./Badges";
import type { ChecklistItem, ComplianceStatus, Company, AuditDocument } from "@/lib/types";

interface RuleRow {
  rule: (typeof CHECKLIST_RULES)[number];
  item?: ChecklistItem;
  status: ComplianceStatus;
  dueDate: string | null;
  notes: string;
  evidenceDocId: string | null;
}

function suggestDueDate(ruleId: string, company: Company): string | null {
  const fy = company.fy_end ? new Date(company.fy_end) : null;
  if (!fy || Number.isNaN(fy.getTime())) return null;
  const map: Record<string, number> = {
    "annual-mgt7": 8, // ~ 60 days after the AGM (held by 30 Sep)
    "annual-aoc4": 7, // ~ 30 days after the AGM
    "annual-mgt1": 7,
    "annual-form8": 12,
    "sebi-lodr-periodic": 4,
    "sebi-brsr": 6,
    "sebi-shareholding": 3,
    "tax-gst": 3,
    "tax-tds": 4,
    "tax-income": 5,
    "tax-professional": 12,
    "labour-pf-esi": 12,
  };
  const months = map[ruleId];
  if (months == null) return null;
  return addDays(fy, 365 * months / 12);
}

export function ComplianceChecklist({
  companyId,
  company,
  documents,
  onChanged,
}: {
  companyId: string;
  company: Company;
  documents: AuditDocument[];
  onChanged: () => void;
}) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ComplianceStatus | "all">("all");

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("audit_checklists")
      .select("*")
      .eq("company_id", companyId);
    setItems((data ?? []) as ChecklistItem[]);
    setLoading(false);
  }, [companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const rows: RuleRow[] = useMemo(() => {
    return CHECKLIST_RULES.map((rule) => {
      const item = items.find((i) => i.item_id === rule.id);
      return {
        rule,
        item,
        status: (item?.status ?? "pending") as ComplianceStatus,
        dueDate: item?.due_date ?? suggestDueDate(rule.id, company),
        notes: item?.notes ?? "",
        evidenceDocId: (item?.evidence as string) ?? null,
      };
    });
  }, [items, company]);

  const stats = useMemo(() => {
    return computeStats(
      rows.map((r) => ({
        id: r.rule.id,
        company_id: companyId,
        item_id: r.rule.id,
        category: r.rule.category,
        title: r.rule.title,
        legal_ref: r.rule.legalRef,
        severity: r.rule.severity,
        status: r.status,
        due_date: r.dueDate,
        evidence: null,
        notes: null,
        marked_by: null,
        marked_at: null,
        updated_at: "",
        created_at: "",
      })) as ChecklistItem[],
    );
  }, [rows, companyId]);

  const save = async (ruleId: string, patch: Partial<Pick<RuleRow, "status" | "dueDate" | "notes" | "evidenceDocId">>) => {
    const supabase = getSupabase();
    if (!supabase) return;
    setSavingId(ruleId);
    try {
      const rule = CHECKLIST_RULES.find((r) => r.id === ruleId)!;
      const existing = items.find((i) => i.item_id === ruleId);
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id ?? null;
      const payload = {
        company_id: companyId,
        item_id: ruleId,
        category: rule.category,
        title: rule.title,
        legal_ref: rule.legalRef,
        severity: rule.severity,
        status: patch.status ?? existing?.status ?? "pending",
        due_date: patch.dueDate !== undefined ? (patch.dueDate || null) : existing?.due_date,
        evidence: patch.evidenceDocId !== undefined ? (patch.evidenceDocId || null) : existing?.evidence,
        notes: patch.notes !== undefined ? (patch.notes || null) : existing?.notes,
        marked_by: patch.status !== undefined ? userId : existing?.marked_by,
        marked_at: patch.status !== undefined ? new Date().toISOString() : existing?.marked_at,
      };

      await supabase
        .from("audit_checklists")
        .upsert(payload, { onConflict: "company_id,item_id" });

      setItems((prev) => {
        const others = prev.filter((i) => i.item_id !== ruleId);
        return [
          ...others,
          {
            id: existing?.id ?? "temp",
            company_id: companyId,
            item_id: ruleId,
            category: rule.category,
            title: rule.title,
            legal_ref: rule.legalRef,
            severity: rule.severity,
            status: payload.status,
            due_date: payload.due_date,
            evidence: payload.evidence,
            notes: payload.notes,
            marked_by: null,
            marked_at: payload.marked_at,
            updated_at: new Date().toISOString(),
            created_at: existing?.created_at ?? new Date().toISOString(),
          } as ChecklistItem,
        ];
      });
      onChanged();
    } finally {
      setSavingId(null);
    }
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.rule.title.toLowerCase().includes(q) ||
        r.rule.legalRef.toLowerCase().includes(q) ||
        r.rule.description.toLowerCase().includes(q) ||
        r.rule.category.toLowerCase().includes(q)
      );
    });
  }, [rows, query, statusFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, RuleRow[]>();
    for (const row of filteredRows) {
      const list = map.get(row.rule.category) ?? [];
      list.push(row);
      map.set(row.rule.category, list);
    }
    return map;
  }, [filteredRows]);

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-brand-600" />
            <h3 className="font-bold text-slate-900">Compliance checklist</h3>
            <span className="chip bg-slate-100 text-slate-600 ring-slate-500/30">{CHECKLIST_RULES.length} rules</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {stats.compliant}
            </span>
            <span className="flex items-center gap-1.5 text-rose-700">
              <XCircle className="h-4 w-4" /> {stats.nonCompliant}
            </span>
            <span className="flex items-center gap-1.5 text-amber-700">
              <Clock className="h-4 w-4" /> {stats.pending}
            </span>
            <span className="text-slate-500">Score: <b className="text-slate-800">{stats.score}%</b></span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rules, sections, descriptions…"
            className="input pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ComplianceStatus | "all")}
          className="input w-auto"
        >
          <option value="all">All statuses</option>
          <option value="compliant">Compliant</option>
          <option value="non_compliant">Non-Compliant</option>
          <option value="pending">Pending</option>
          <option value="na">N/A</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 py-12 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-sm font-medium">Loading checklist…</span>
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="card px-8 py-12 text-center text-sm text-slate-500">
          No rules match your filters.
        </div>
      ) : (
        <div className="space-y-8">
          {CHECKLIST_CATEGORIES.map((cat) => {
            const catRows = grouped.get(cat.name);
            if (!catRows || catRows.length === 0) return null;
            const catStats = computeStats(
              catRows.map((r) => ({
                id: r.rule.id,
                company_id: companyId,
                item_id: r.rule.id,
                category: r.rule.category,
                title: r.rule.title,
                legal_ref: r.rule.legalRef,
                severity: r.rule.severity,
                status: r.status,
                due_date: r.dueDate,
                evidence: null,
                notes: null,
                marked_by: null,
                marked_at: null,
                updated_at: "",
                created_at: "",
              })) as ChecklistItem[],
            );
            return (
              <section key={cat.name} className="animate-fade-in">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{cat.name}</h3>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                  <span className={cn(
                    "chip",
                    catStats.nonCompliant > 0
                      ? "bg-rose-50 text-rose-700 ring-rose-600/30"
                      : catStats.compliant > 0
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-600/30"
                        : "bg-slate-100 text-slate-600 ring-slate-500/30",
                  )}>
                    {catStats.nonCompliant > 0
                      ? `${catStats.nonCompliant} non-compliant`
                      : `${catStats.compliant}/${catStats.total} compliant`}
                  </span>
                </div>

                <div className="card divide-y divide-slate-100">
                  {catRows.map((row) => {
                    const isSaving = savingId === row.rule.id;
                    const evidenceDoc = documents.find((d) => d.id === row.evidenceDocId);
                    return (
                      <div key={row.rule.id} className="p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold text-slate-900">{row.rule.title}</h4>
                              <SeverityBadge severity={row.rule.severity} />
                              <SourceBadge source={row.rule.source} />
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{row.rule.description}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                              <span className="chip bg-brand-50 text-brand-700 ring-brand-600/30">
                                {row.rule.legalRef}
                              </span>
                              <span className="chip bg-slate-50 text-slate-600 ring-slate-500/30">
                                {row.rule.frequency}
                              </span>
                            </div>
                            <p className="mt-2 text-xs italic text-slate-500">
                              <b className="font-semibold text-slate-600 not-italic">Verify:</b> {row.rule.verification}
                            </p>
                            <p className="mt-1 text-xs italic text-slate-500">
                              <b className="font-semibold text-slate-600 not-italic">Non-compliance risk:</b> {row.rule.risk}
                            </p>
                          </div>

                          <div className="flex w-full shrink-0 flex-col items-end gap-2">
                            <div className="flex w-full items-center gap-1.5">
                              {(["compliant", "non_compliant", "pending", "na"] as ComplianceStatus[]).map((s) => {
                                const meta = {
                                  compliant: { icon: CheckCircle2, color: "text-emerald-600 hover:bg-emerald-50" },
                                  non_compliant: { icon: XCircle, color: "text-rose-600 hover:bg-rose-50" },
                                  pending: { icon: Clock, color: "text-amber-600 hover:bg-amber-50" },
                                  na: { icon: MinusCircle, color: "text-slate-500 hover:bg-slate-100" },
                                }[s];
                                const Icon = meta.icon;
                                const active = row.status === s;
                                return (
                                  <button
                                    key={s}
                                    type="button"
                                    title={s === "compliant" ? "Compliant" : s === "non_compliant" ? "Non-Compliant" : s === "pending" ? "Pending" : "Not applicable"}
                                    onClick={() => save(row.rule.id, { status: s })}
                                    disabled={isSaving}
                                    className={cn(
                                      "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold ring-1 transition-colors",
                                      active
                                        ? "bg-slate-900 text-white ring-slate-900"
                                        : meta.color + " text-slate-600 ring-slate-200",
                                    )}
                                  >
                                    <Icon className="h-4 w-4" />
                                  </button>
                                );
                              })}
                            </div>

                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin text-slate-400" /> : null}
                          </div>
                        </div>

                        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-2">
                          <div>
                            <label className="label">Due date</label>
                            <div className="flex items-center gap-2">
                              <CalendarDays className="h-4 w-4 text-slate-400" />
                              <input
                                type="date"
                                value={row.dueDate ?? ""}
                                onChange={(e) => save(row.rule.id, { dueDate: e.target.value || null })}
                                disabled={isSaving}
                                className="input !py-2"
                              />
                            </div>
                            {row.dueDate && row.status === "pending" ? (
                              <p className="mt-1 text-xs font-semibold text-rose-600">
                                Overdue — pending as on {formatDate(new Date().toISOString())}
                              </p>
                            ) : null}
                          </div>

                          <div>
                            <label className="label">Evidence document</label>
                            <select
                              value={row.evidenceDocId ?? ""}
                              onChange={(e) => save(row.rule.id, { evidenceDocId: e.target.value || null })}
                              disabled={isSaving}
                              className="input !py-2"
                            >
                              <option value="">— None —</option>
                              {documents.map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.file_name}
                                </option>
                              ))}
                            </select>
                            {evidenceDoc ? (
                              <p className="mt-1 text-xs text-slate-500">
                                Attached: {evidenceDoc.file_name} ·{" "}
                                <a href="#documents" className="font-semibold text-brand-600 hover:underline">
                                  view in Documents
                                </a>
                              </p>
                            ) : null}
                          </div>

                          <div className="md:col-span-2">
                            <label className="label">Notes / findings</label>
                            <div className="relative">
                              <FileText className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              <textarea
                                value={row.notes}
                                onChange={(e) => save(row.rule.id, { notes: e.target.value })}
                                disabled={isSaving}
                                rows={2}
                                placeholder="Record what was checked and the finding…"
                                className="input pl-9"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Save className="h-3.5 w-3.5" />
        Your status, due date, evidence and notes are saved automatically and shared with your team.
      </p>
    </div>
  );
}
