"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ClipboardCheck,
  FileStack,
  Users,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/checklist", label: "Compliance Checklist", icon: ClipboardCheck },
  { href: "/documents", label: "Documents", icon: FileStack },
  { href: "/team", label: "Team", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-ink-900 text-slate-300">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-900/50">
          <ShieldCheck className="h-6 w-6 text-white" />
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
          </span>
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-white">Audit Assistant</h1>
          <p className="truncate text-[11px] text-slate-400">Compliance Audit Platform</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
              )}
            >
              <Icon className={cn("h-4.5 w-4.5 shrink-0", active ? "text-brand-300" : "text-slate-500 group-hover:text-slate-300")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-5">
        <div className="card-dark p-4">
          <p className="text-xs font-semibold text-white">Team Workspace</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Open access — no sign-in needed. Everyone shares the same companies, checklists and documents and can work simultaneously. Sign in (optional) to identify yourself.
          </p>
        </div>
      </div>
    </aside>
  );
}
