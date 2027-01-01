"use client";

import { useMemo, useState } from "react";
import { ClipboardCheck, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CHECKLIST_CATEGORIES, CHECKLIST_RULES } from "@/lib/compliance-checklist";
import { SeverityBadge, SourceBadge } from "@/components/Badges";

export default function ChecklistReferencePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHECKLIST_RULES.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.legalRef.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <AppShell
      title="Compliance Checklist Reference"
      subtitle="Every rule and section the checklist is built on — Companies Act 2013, SEBI LODR, FEMA and other statutes"
    >
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="card p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rules, sections, rules…"
                className="input pl-9"
              />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input w-auto">
              <option value="all">All categories</option>
              {CHECKLIST_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {filtered.length} of {CHECKLIST_RULES.length} rules · each item in a company audit is drawn from this rule set.
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="card px-8 py-14 text-center text-sm text-slate-500">
            No rules match your search.
          </div>
        ) : (
          <div className="space-y-8">
            {CHECKLIST_CATEGORIES.map((cat) => {
              const rows = filtered.filter((r) => r.category === cat.name);
              if (rows.length === 0) return null;
              return (
                <section key={cat.name} className="animate-fade-in">
                  <div className="mb-3">
                    <h2 className="text-base font-bold text-slate-900">{cat.name}</h2>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                  <div className="card divide-y divide-slate-100">
                    {rows.map((rule) => (
                      <div key={rule.id} className="p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">{rule.title}</h3>
                          <SeverityBadge severity={rule.severity} />
                          <SourceBadge source={rule.source} />
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{rule.description}</p>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs">
                          <span className="chip bg-brand-50 text-brand-700 ring-brand-600/30">
                            {rule.legalRef}
                          </span>
                          <span className="chip bg-slate-50 text-slate-600 ring-slate-500/30">{rule.frequency}</span>
                        </div>
                        <div className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                          <p>
                            <b className="font-semibold text-slate-700">Verify:</b>{" "}
                            <span className="text-slate-600">{rule.verification}</span>
                          </p>
                          <p>
                            <b className="font-semibold text-slate-700">Non-compliance risk:</b>{" "}
                            <span className="text-slate-600">{rule.risk}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <div className="card flex items-center gap-2 p-4 text-sm text-slate-600">
          <ClipboardCheck className="h-4 w-4 text-brand-600" />
          The checklist for each company is generated automatically from this rule set, filtered by company profile and marked during the audit.
        </div>
      </div>
    </AppShell>
  );
}
