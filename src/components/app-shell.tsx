"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./brand-mark";
import { useAuth } from "./auth-context";
import {
  BookOpenIcon,
  HomeIcon,
  InboxIcon,
  LockIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldCheckIcon,
  XIcon,
} from "@/lib/icons";
import { loadPropertyProfile } from "@/lib/storage";

const NAV_ITEMS = [
  { href: "/app", label: "Front Desk", icon: HomeIcon, exact: true },
  { href: "/app/house-book", label: "House Book", icon: BookOpenIcon, exact: false },
  { href: "/app/inbox", label: "Guest Inbox", icon: InboxIcon, exact: false },
  { href: "/app/settings", label: "Settings", icon: SettingsIcon, exact: false },
];

const ROLE_BADGE_LABELS: Record<string, string> = {
  admin: "Admin",
  staff: "Staff",
  viewer: "Viewer",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [innName, setInnName] = React.useState<string>("Cedar & Salt Inn");

  React.useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      const profile = loadPropertyProfile(user.id, user.innName);
      setInnName(profile.innName || user.innName);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user, pathname]);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const visibleNavItems =
    user?.role === "admin"
      ? [
          ...NAV_ITEMS,
          { href: "/app/admin", label: "Admin", icon: ShieldCheckIcon, exact: false },
        ]
      : NAV_ITEMS;

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-stone-800/80">
        <BrandMark href="/app" subtitle="Innkeeper Desk" compact />
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleNavItems.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  : "text-stone-400 hover:text-stone-100 hover:bg-stone-800/60 border border-transparent"
              }`}
            >
              <Icon width={17} height={17} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-stone-800/80 space-y-3">
        <div className="rounded-lg bg-stone-950/70 border border-stone-800 px-3 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
            <LockIcon width={13} height={13} />
            <span>Auto-Send Locked ON</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1 leading-relaxed">
            Every reply stays in Draft mode until staff approves.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void logout()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-stone-300 border border-stone-800 hover:bg-stone-800/80 hover:text-stone-100 transition-colors cursor-pointer"
        >
          <LogOutIcon width={14} height={14} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-stone-900/90 border-r border-stone-800/80">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-stone-900 border-r border-stone-800 flex flex-col">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-md text-stone-400 hover:text-stone-100 hover:bg-stone-800"
              aria-label="Close navigation"
            >
              <XIcon width={18} height={18} />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 h-16 bg-stone-950/85 backdrop-blur-md border-b border-stone-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-stone-800"
              aria-label="Open navigation"
            >
              <MenuIcon width={18} height={18} />
            </button>
            <div className="min-w-0">
              <p className="font-serif text-lg text-stone-100 truncate leading-tight">
                {innName}
              </p>
              <p className="text-[11px] text-stone-400 hidden sm:block">
                Grounded House Book concierge • Staff draft review required
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-medium">
              {user?.role ? ROLE_BADGE_LABELS[user.role] ?? "Staff" : "Staff"}
            </span>
            <div className="text-right hidden md:block">
              <p className="text-xs font-medium text-stone-200">
                {loading ? "Loading..." : user?.name || "Innkeeper"}
              </p>
              <p className="text-[11px] text-stone-500">{user?.email || ""}</p>
            </div>
            <Link
              href="/"
              className="text-xs text-stone-400 hover:text-amber-400 transition-colors px-2.5 py-1.5 rounded-md border border-stone-800 hover:border-amber-500/30"
            >
              Marketing site
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
