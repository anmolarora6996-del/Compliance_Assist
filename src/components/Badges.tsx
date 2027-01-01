"use client";

import type { ComplianceStatus, Severity } from "@/lib/types";
import { STATUS_META, SEVERITY_META } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: ComplianceStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className={cn("chip", meta.badge)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const meta = SEVERITY_META[severity];
  return <span className={cn("chip", meta.badge)}>{meta.label} risk</span>;
}

export function SourceBadge({ source }: { source: string }) {
  const map: Record<string, string> = {
    MCA: "bg-brand-50 text-brand-700 ring-brand-600/30",
    NSE: "bg-emerald-50 text-emerald-700 ring-emerald-600/30",
    BSE: "bg-amber-50 text-amber-700 ring-amber-600/30",
    Manual: "bg-slate-100 text-slate-600 ring-slate-500/30",
    All: "bg-violet-50 text-violet-700 ring-violet-600/30",
  };
  return <span className={cn("chip", map[source] ?? map.Manual)}>{source}</span>;
}
