"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, User as UserIcon, ShieldCheck, LogIn } from "lucide-react";
import { useAuth } from "@/lib/useAuth";
import { cn } from "@/lib/utils";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName =
    user?.email?.split("@")[0] ?? user?.email ?? "Team Member";

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between px-8 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold text-slate-900">{title}</h2>
          {subtitle ? <p className="truncate text-sm text-slate-500">{subtitle}</p> : null}
        </div>

        {!user ? (
          // Sign-in is optional — the app is open to everyone.
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">
              Open access
            </span>
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="btn-secondary !py-2"
            >
              <LogIn className="h-4 w-4" />
              Sign in
            </button>
          </div>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="max-w-44 truncate">{displayName}</span>
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg animate-fade-in">
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-slate-800">{displayName}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email ?? "—"}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50",
                  )}
                >
                  <LogOut className="h-4 w-4 text-slate-400" />
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </header>
  );
}
