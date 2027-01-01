"use client";

import { useMemo } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Printer,
  ListChecks,
} from "lucide-react";
import { CHECKLIST_RULES } from "@/lib/compliance-checklist";
import { computeStats, formatDate, cn } from "@/lib/utils";
import { StatusBadge } from "./Badges";
import type { ChecklistItem, Company } from "@/lib/types";

export function FindingsPanel({
  company,
  items,
}: {
  company: Company;
  items: ChecklistItem[];
}) {
  const findings = useMemo(() => {
    const rows = CHECKLIST_RULES.map((rule) => {
      const item = items.find((i) => i.item_id === rule.id);
      const status = (item?.status ?? "pending") as ChecklistItem["status"];
      const overdue =
        status === "pending" &&
        item?.due_date &&
        item.due_date < new Date().toISOString().slice(0, 10);
      return { rule, item, status, overdue };
    });
    const nonCompliant = rows.filter((r) => r.status === "non_compliant");
    const overdue = rows.filter((r) => r.overdue);
    const compliant = rows.filter((r) => r.status === "compliant");
    const stats = computeStats(
      rows.map((r) => ({
        id: r.rule.id,
        company_id: company.id,
        item_id: r.rule.id,
        category: r.rule.category,
        title: r.rule.title,
        legal_ref: r.rule.legalRef,
        severity: r.rule.severity,
        status: r.status,
        due_date: r.item?.due_date ?? null,
        evidence: r.item?.evidence ?? null,
        notes: r.item?.notes ?? null,
        marked_by: null,
        marked_at: null,
        updated_at: "",
        created_at: "",
      })) as ChecklistItem[],
    );
    return { nonCompliant, overdue, compliant, stats, rows };
  }, [company.id, items]);

  const print = () => window.print();

  const risk = findings.stats.nonCompliant > 0 ? "rose" : findings.stats.overdue > 0 ? "amber" : "emerald";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Compliance score</p>
          <p className={cn("mt-2 text-3xl font-bold", risk === "rose" ? "text-rose-600" : risk === "amber" ? "text-amber-600" : "text-emerald-600")}>
            {findings.stats.score}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {findings.stats.evaluated} of {findings.stats.total} rules evaluated
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Compliant</p>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{findings.stats.compliant}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Non-compliant</p>
            <XCircle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-rose-600">{findings.stats.nonCompliant}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overdue</p>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-amber-600">{findings.stats.overdue}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-500" />
            <h3 className="font-bold text-slate-900">Non-compliance & findings</h3>
          </div>
          <button type="button" onClick={print} className="btn-secondary">
            <Printer className="h-4 w-4" />
            Print report
          </button>
        </div>

        {findings.nonCompliant.length === 0 && findings.overdue.length === 0 ? (
          <div className="px-8 py-12 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <p className="mt-3 font-semibold text-slate-800">No non-compliance detected</p>
            <p className="mt-1 text-sm text-slate-500">
              All checked items are compliant and nothing is overdue. Keep the checklist up to date as on {formatDate(new Date().toISOString())}.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {[...findings.nonCompliant, ...findings.overdue].map(({ rule, item, status, overdue }) => (
              <div key={rule.id} className="px-6 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">{rule.title}</span>
                      {overdue ? (
                        <span className="chip bg-amber-50 text-amber-700 ring-amber-600/30">
                          <AlertTriangle className="h-3 w-3" /> Overdue
                        </span>
                      ) : (
                        <span className="chip bg-rose-50 text-rose-700 ring-rose-600/30">
                          <XCircle className="h-3 w-3" /> Non-compliant
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                      <span className="chip bg-brand-50 text-brand-700 ring-brand-600/30">{rule.legalRef}</span>
                      <span className="chip bg-slate-50 text-slate-600 ring-slate-500/30">{rule.category}</span>
                      {item?.due_date ? (
                        <span className="text-slate-500">Due: {formatDate(item.due_date)}</span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      <b className="font-semibold text-slate-700">Risk:</b> {rule.risk}
                    </p>
                    {item?.notes ? (
                      <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        <b className="font-semibold text-slate-700">Notes:</b> {item.notes}
                      </p>
                    ) : null}
                  </div>
                  <StatusBadge status={status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-brand-600" />
          <h3 className="font-bold text-slate-900">Checklist summary</h3>
        </div>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="flex h-full">
            <div className="h-full bg-emerald-500" style={{ width: `${(findings.stats.compliant / findings.stats.total) * 100 || 0}%` }} />
            <div className="h-full bg-rose-500" style={{ width: `${(findings.stats.nonCompliant / findings.stats.total) * 100 || 0}%` }} />
            <div className="h-full bg-amber-400" style={{ width: `${(findings.stats.pending / findings.stats.total) * 100 || 0}%` }} />
            <div className="h-full bg-slate-300" style={{ width: `${(findings.stats.na / findings.stats.total) * 100 || 0}%` }} />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Compliant {findings.stats.compliant}</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Non-Compliant {findings.stats.nonCompliant}</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Pending {findings.stats.pending}</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> N/A {findings.stats.na}</span>
        </div>
      </div>
    </div>
  );
}
