"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, ShieldCheck, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/useAuth";
import { formatDate } from "@/lib/utils";
import type { UserProfile } from "@/lib/types";

export default function TeamPage() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("user_profiles")
      .select("*")
      .order("created_at", { ascending: true });
    setProfiles((data ?? []) as UserProfile[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell title="Team" subtitle="Everyone who can access this shared workspace">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="card p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Team workspace</h3>
              <p className="mt-1 text-sm text-slate-600">
                All signed-in members see the same companies, checklists and documents and can work simultaneously — perfect for a shared audit engagement.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-3 py-16 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-sm font-medium">Loading team members…</span>
          </div>
        ) : (
          <div className="card divide-y divide-slate-100">
            {profiles.map((p) => (
              <div key={p.id} className="flex items-center gap-4 px-6 py-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 font-bold text-brand-700">
                  {(p.full_name || "?").slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">
                    {p.full_name || "Team member"}
                    {p.user_id === user?.id ? (
                      <span className="ml-2 chip bg-emerald-50 text-emerald-700 ring-emerald-600/30">You</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-slate-500">Joined {formatDate(p.created_at)}</p>
                </div>
                <span className="chip bg-slate-100 text-slate-600 ring-slate-500/30">
                  <ShieldCheck className="h-3 w-3" />
                  {p.role}
                </span>
              </div>
            ))}
            {profiles.length === 0 ? (
              <div className="px-8 py-12 text-center text-sm text-slate-500">
                No profiles registered yet. Sign up or sign in to create one.
              </div>
            ) : null}
          </div>
        )}
      </div>
    </AppShell>
  );
}
