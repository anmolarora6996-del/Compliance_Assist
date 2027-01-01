/** Core shared types for Audit Assistant */

export type ComplianceStatus = "compliant" | "non_compliant" | "pending" | "na";
export type Severity = "high" | "medium" | "low";

/** A single compliance rule from the comprehensive rule set (Companies Act 2013, SEBI LODR, FEMA, etc.) */
export interface ChecklistRule {
  id: string;
  category: string;
  title: string;
  description: string;
  /** Legal reference — Section / Rule / Form / Regulation */
  legalRef: string;
  /** Primary data source that helps verify the item: MCA / NSE / BSE / Manual */
  source: "MCA" | "NSE" | "BSE" | "Manual" | "All";
  /** Filing / verification frequency */
  frequency: string;
  severity: Severity;
  /** How the auditor should verify compliance */
  verification: string;
  /** What non-compliance means / consequence */
  risk: string;
}

export interface Company {
  id: string;
  cin: string;
  company_name: string;
  company_type: string | null;
  status: string | null;
  roc: string | null;
  roc_code: string | null;
  incorporation_date: string | null;
  registered_office: string | null;
  authorized_capital: string | null;
  paidup_capital: string | null;
  networth: string | null;
  turnover: string | null;
  email: string | null;
  activity: string | null;
  listing_status: string | null;
  agm_date: string | null;
  fy_end: string | null;
  data_sources: Record<string, string> | null;
  company_data: Record<string, unknown> | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: string;
  company_id: string;
  item_id: string;
  category: string;
  title: string;
  legal_ref: string;
  severity: Severity;
  status: ComplianceStatus;
  due_date: string | null;
  evidence: string | null;
  notes: string | null;
  marked_by: string | null;
  marked_at: string | null;
  updated_at: string;
  created_at: string;
}

export interface AuditDocument {
  id: string;
  company_id: string;
  item_id: string | null;
  file_name: string;
  file_path: string;
  file_size: number;
  file_type: string;
  note: string | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  role: string;
  created_at: string;
}

export interface FetchedSource {
  name: string;
  status: "ok" | "error";
  data?: Record<string, unknown>;
  error?: string;
}

export interface FetchedCompany {
  cin: string;
  name: string;
  companyType: string | null;
  companyStatus: string | null;
  roc: string | null;
  rocCode: string | null;
  incorporationDate: string | null;
  registeredOffice: string | null;
  authorizedCapital: string | null;
  paidupCapital: string | null;
  networth: string | null;
  turnover: string | null;
  email: string | null;
  activity: string | null;
  sources: FetchedSource[];
  fetchedAt: string;
}

export const STATUS_META: Record<ComplianceStatus, { label: string; badge: string; ring: string }> = {
  compliant: { label: "Compliant", badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/30", ring: "ring-emerald-500/30" },
  non_compliant: { label: "Non-Compliant", badge: "bg-rose-50 text-rose-700 ring-rose-600/30", ring: "ring-rose-500/30" },
  pending: { label: "Pending", badge: "bg-amber-50 text-amber-700 ring-amber-600/30", ring: "ring-amber-500/30" },
  na: { label: "N/A", badge: "bg-slate-100 text-slate-600 ring-slate-500/30", ring: "ring-slate-500/30" },
};

export const SEVERITY_META: Record<Severity, { label: string; badge: string }> = {
  high: { label: "High", badge: "bg-rose-100 text-rose-700" },
  medium: { label: "Medium", badge: "bg-amber-100 text-amber-700" },
  low: { label: "Low", badge: "bg-sky-100 text-sky-700" },
};
