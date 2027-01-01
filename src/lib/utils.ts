import type { ChecklistItem, ComplianceStatus } from "./types";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** CIN: 21 characters, alphanumeric (e.g. U29100DL1980PLC037562) */
export function isValidCin(cin: string): boolean {
  const cleaned = cin.trim().toUpperCase().replace(/[\s-]/g, "");
  return /^[A-Z0-9]{21}$/.test(cleaned);
}

export function normalizeCin(cin: string): string {
  return cin.trim().toUpperCase().replace(/[\s-]/g, "");
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Roughly format a large number in Indian convention (e.g., 12345678 → 1.23 Cr) */
export function formatNumber(value: string | null | undefined): string {
  if (!value) return "—";
  const n = Number(String(value).replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n)) return value;
  if (n >= 1e7) return `${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `${(n / 1e5).toFixed(2)} L`;
  return String(n);
}

export function daysBetween(from: string | Date, to: string | Date): number {
  const a = typeof from === "string" ? new Date(from) : from;
  const b = typeof to === "string" ? new Date(to) : to;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function addDays(date: string | Date, days: number): string {
  const d = typeof date === "string" ? new Date(date) : new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function startOfFinancialYear(dateStr: string | null): string {
  // FY in India runs Apr 1 – Mar 31.
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.getUTCFullYear() <= 3 ? "" : `${d.getUTCFullYear() - 1}-04-01`;
}

export interface ComplianceStats {
  total: number;
  compliant: number;
  nonCompliant: number;
  pending: number;
  na: number;
  overdue: number;
  evaluated: number;
  score: number;
}

export function computeStats(items: ChecklistItem[], asOn: Date = new Date()): ComplianceStats {
  const total = items.length;
  const compliant = items.filter((i) => i.status === "compliant").length;
  const nonCompliant = items.filter((i) => i.status === "non_compliant").length;
  const pending = items.filter((i) => i.status === "pending").length;
  const na = items.filter((i) => i.status === "na").length;
  const overdue = items.filter((i) => i.status === "pending" && i.due_date && i.due_date < asOn.toISOString().slice(0, 10)).length;
  const evaluated = compliant + nonCompliant;
  const score = evaluated > 0 ? Math.round((compliant / evaluated) * 100) : 0;
  return { total, compliant, nonCompliant, pending, na, overdue, evaluated, score };
}

export function statusLabel(status: ComplianceStatus): string {
  const map: Record<ComplianceStatus, string> = {
    compliant: "Compliant",
    non_compliant: "Non-Compliant",
    pending: "Pending",
    na: "N/A",
  };
  return map[status];
}

export function fileExt(name: string): string {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop()!.toLowerCase() : "";
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "document";
}
