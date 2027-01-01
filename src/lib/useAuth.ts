"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "./supabase/client";

export interface AuthState {
  user: User | null;
  loading: boolean;
  configured: boolean;
}

/** Shared auth hook: resolves the current session exactly once and keeps it in sync. */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    configured: isSupabaseConfigured(),
  });

  const refresh = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) {
      setState({ user: null, loading: false, configured: false });
      return null;
    }
    const { data } = await supabase.auth.getUser();
    setState({ user: data.user ?? null, loading: false, configured: true });
    return data.user ?? null;
  }, []);

  useEffect(() => {
    let active = true;

    const supabase = getSupabase();
    if (!supabase) {
      if (active) setState({ user: null, loading: false, configured: false });
      return;
    }

    const run = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      setState({ user: data.user ?? null, loading: false, configured: true });
    };

    run();

    // Keep the session state in sync across tabs.
    const onAuthChange = (_event: string, session: { user: User | null } | null) => {
      if (active) setState((s) => ({ ...s, user: session?.user ?? null, loading: false }));
    };
    supabase.auth.onAuthStateChange(onAuthChange);

    return () => {
      active = false;
      supabase.auth.onAuthStateChange(() => {});
    };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    setState((s) => ({ ...s, user: null, loading: false }));
  }, []);

  return { ...state, refresh, signOut };
}
