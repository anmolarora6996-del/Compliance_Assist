"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { CompanyDetail } from "@/components/CompanyDetail";
import { getSupabase } from "@/lib/supabase/client";
import type { Company } from "@/lib/types";

export default function CompanyPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const companyId = params?.id ?? "";

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!companyId) {
      setError("Invalid company link.");
      setLoading(false);
      return;
    }
    const supabase = getSupabase();
    if (!supabase) {
      setError("Backend not configured. Set Supabase environment variables and deploy.");
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    supabase
      .from("companies")
      .select("*")
      .eq("id", companyId)
      .single()
      .then((res) => {
        if (!active) return;
        if (res.error || !res.data) {
          setError("Company not found or not accessible.");
        } else {
          setCompany(res.data as Company);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [companyId]);

  return (
    <AppShell
      title="Company audit workspace"
      subtitle={company ? `${company.company_name} · ${company.cin}` : undefined}
    >
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>

        {loading ? (
          <div className="flex items-center gap-3 py-20 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-sm font-medium">Loading company…</span>
          </div>
        ) : error || !company ? (
          <div className="card flex flex-col items-center gap-3 px-8 py-16 text-center">
            <AlertCircle className="h-8 w-8 text-rose-500" />
            <h2 className="text-lg font-bold text-slate-900">Could not open this company</h2>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => router.push("/")} className="btn-primary">
                Back to dashboard
              </button>
            </div>
          </div>
        ) : (
          <CompanyDetail company={company} />
        )}
      </div>
    </AppShell>
  );
}
