"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FileStack,
  Upload,
  Loader2,
  Trash2,
  Download,
  FileText,
  XCircle,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import { formatBytes, formatDateTime, sanitizeFileName, fileExt, cn } from "@/lib/utils";
import type { AuditDocument } from "@/lib/types";

const MAX_FILE_MB = 25;

export function DocumentManager({
  companyId,
  onChanged,
}: {
  companyId: string;
  onChanged: () => void;
}) {
  const supabaseRef = useRef<ReturnType<typeof getSupabase> | undefined>(undefined);
  const [documents, setDocuments] = useState<AuditDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supabase = getSupabase();
  supabaseRef.current = supabase;
  const { user } = useAuth();

  const load = useCallback(async () => {
    const client = supabaseRef.current;
    if (!client) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await client
      .from("audit_documents")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });
    setDocuments((data ?? []) as AuditDocument[]);
    setLoading(false);
  }, [companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const upload = async (files: FileList | File[]) => {
    const client = supabaseRef.current;
    if (!client) {
      setError("Backend not configured. Set Supabase environment variables.");
      return;
    }
    setError(null);
    setUploading(true);

    const fileArray = Array.from(files);
    const failed: string[] = [];

    for (const file of fileArray) {
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        failed.push(`${file.name} (exceeds ${MAX_FILE_MB} MB)`);
        continue;
      }
      try {
        const path = `${companyId}/${Date.now()}-${sanitizeFileName(file.name)}`;
        const { error: upError } = await client.storage
          .from("audit-documents")
          .upload(path, file, { upsert: false });
        if (upError) throw upError;

        await client.from("audit_documents").insert({
          company_id: companyId,
          file_name: file.name,
          file_path: path,
          file_size: file.size,
          file_type: file.type || fileExt(file.name),
          note: null,
          uploaded_by: user?.id ?? null,
        });
      } catch (err) {
        failed.push(`${file.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    setUploading(false);
    if (failed.length > 0) {
      setError(`Some files could not be uploaded: ${failed.join("; ")}`);
    }
    await load();
    onChanged();
  };

  const download = async (doc: AuditDocument) => {
    const client = supabaseRef.current;
    if (!client) return;
    const { data, error: signedError } = await client.storage
      .from("audit-documents")
      .createSignedUrl(doc.file_path, 3600);
    if (signedError || !data?.signedUrl) {
      setError(`Could not generate a download link: ${signedError?.message ?? "unknown error"}`);
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const remove = async (doc: AuditDocument) => {
    const client = supabaseRef.current;
    if (!client) return;
    const { error: dbError } = await client.from("audit_documents").delete().eq("id", doc.id);
    if (dbError) {
      setError(dbError.message);
      return;
    }
    await client.storage.from("audit-documents").remove([doc.file_path]);
    await load();
    onChanged();
  };

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length > 0) upload(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "card flex cursor-pointer flex-col items-center justify-center border-2 border-dashed px-8 py-10 text-center transition-colors",
          dragOver ? "border-brand-400 bg-brand-50" : "border-slate-300 bg-slate-50/50",
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
          <Upload className="h-6 w-6" />
        </div>
        <p className="mt-3 font-semibold text-slate-800">
          Upload audit documents
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Drag & drop or click to upload — minutes, registers, filings, evidence (max {MAX_FILE_MB} MB per file)
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) upload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {uploading ? (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Uploading documents…
        </div>
      ) : null}

      {/* Document list */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
          <FileStack className="h-4 w-4 text-brand-600" />
          <h3 className="font-bold text-slate-900">Documents</h3>
          <span className="chip bg-slate-100 text-slate-600 ring-slate-500/30">{documents.length}</span>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-12 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm">Loading documents…</span>
          </div>
        ) : documents.length === 0 ? (
          <div className="px-8 py-12 text-center text-sm text-slate-500">
            No documents uploaded yet. Add minutes, registers and other evidence here — they are linked to the company and available to your whole team.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {documents.map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 px-6 py-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-800">{doc.file_name}</p>
                  <p className="text-xs text-slate-500">
                    {formatBytes(doc.file_size)} · {formatDateTime(doc.created_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => download(doc)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-brand-50 hover:text-brand-600"
                  title="Download"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(doc)}
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
