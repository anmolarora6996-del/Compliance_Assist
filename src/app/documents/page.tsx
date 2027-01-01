"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileStack, Loader2, Download, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { getSupabase } from "@/lib/supabase/client";
import { formatBytes, formatDateTime } from "@/lib/utils";
import type { AuditDocument, Company } from "@/lib/types";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<AuditDocument[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [docsRes, compRes] = await Promise.all([
      supabase.from("audit_documents").select("*").order("created_at", { ascending: false }),
      supabase.from("companies").select("id, company_name, cin"),
    ]);
    setDocuments((docsRes.data ?? []) as AuditDocument[]);
    setCompanies((compRes.data ?? []) as Company[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const companyName = (id: string) =>
    companies.find((c) => c.id === id)?.company_name ?? "—";

  const download = async (doc: AuditDocument) => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { data, error } = await supabase.storage
      .from("audit-documents")
      .createSignedUrl(doc.file_path, 3600);
    if (error || !data?.signedUrl) return;
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const remove = async (doc: AuditDocument) => {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.from("audit_documents").delete().eq("id", doc.id);
    await supabase.storage.from("audit-documents").remove([doc.file_path]);
    await load();
  };

  return (
    <AppShell title="Documents" subtitle="All audit documents uploaded by the team">
      <div className="mx-auto max-w-5xl">
        {loading ? (
          <div className="flex items-center gap-3 py-16 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-sm font-medium">Loading documents…</span>
          </div>
        ) : documents.length === 0 ? (
          <EmptyState
            icon={<FileStack className="h-7 w-7" />}
            title="No documents uploaded"
            description="Upload minutes, registers, filings and other evidence from any company workspace — they are shared with the whole team."
            action={
              <Link href="/" className="btn-primary">
                Go to a company workspace
              </Link>
            }
          />
        ) : (
          <div className="card divide-y divide-slate-100">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <FileStack className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{doc.file_name}</p>
                  <p className="text-xs text-slate-500">
                    {companyName(doc.company_id)} · {formatBytes(doc.file_size)} · {formatDateTime(doc.created_at)}
                  </p>
                </div>
                <Link
                  href={`/companies/${doc.company_id}`}
                  className="btn-secondary !py-1.5 text-xs"
                >
                  Open company
                </Link>
                <button
                  type="button"
                  onClick={() => download(doc)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-brand-50 hover:text-brand-600"
                  title="Download"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(doc)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
