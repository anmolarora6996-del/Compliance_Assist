"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useAuth } from "@/lib/useAuth";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { user, loading, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && configured) {
      router.replace("/login");
    }
  }, [loading, user, configured, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-brand-200" />
          <p className="text-sm font-medium">Loading Audit Assistant…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (!configured) {
      return (
        <div className="flex h-screen items-center justify-center bg-slate-100 px-4">
          <div className="card w-full max-w-md p-7 text-center">
            <h2 className="text-lg font-bold text-slate-900">Backend not configured</h2>
            <p className="mt-2 text-sm text-slate-600">
              Audit Assistant is running, but the Supabase backend is not connected yet.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Set the <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-brand-700">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-brand-700">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> environment
              variables on your deployment and reload the page.
            </p>
          </div>
        </div>
      );
    }
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-brand-200" />
          <p className="text-sm font-medium text-slate-500">Redirecting to sign in…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto px-8 py-6">{children}</main>
      </div>
    </div>
  );
}
