"use client";

import * as React from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import {
  CATEGORY_LABELS,
  type GuestThread,
  type HouseBookCategory,
  type HouseBookSection,
} from "@/lib/house-book";
import { loadHouseBook, loadInboxThreads } from "@/lib/storage";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  InboxIcon,
  LockIcon,
} from "@/lib/icons";

export default function FrontDeskPage() {
  const { user } = useAuth();
  const [sections, setSections] = React.useState<HouseBookSection[]>([]);
  const [threads, setThreads] = React.useState<GuestThread[]>([]);

  React.useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setSections(loadHouseBook(user.id));
      setThreads(loadInboxThreads(user.id));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user]);

  const pendingDrafts = threads.filter((t) => t.status === "draft").length;
  const silentCount = threads.filter((t) => t.status === "silent").length;
  const approvedCount = threads.filter((t) => t.status === "approved").length;

  const categoryCounts = React.useMemo(() => {
    const counts: Record<HouseBookCategory, number> = {
      "check-in-out": 0,
      pets: 0,
      breakfast: 0,
      policies: 0,
      "local-recs": 0,
      emergency: 0,
    };
    for (const s of sections) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, [sections]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
            Front Desk Overview
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-50 mt-1">
            Good to see you, {user?.name?.split(" ")[0] || "Innkeeper"}
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            All guest replies remain in draft mode until your staff approves them.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/app/house-book"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-stone-900 border border-stone-700 text-stone-200 hover:border-amber-500/40 transition-colors"
          >
            <BookOpenIcon width={15} height={15} />
            <span>Edit House Book</span>
          </Link>
          <Link
            href="/app/inbox"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors"
          >
            <InboxIcon width={15} height={15} />
            <span>Open Guest Inbox</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-5">
          <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
            <span>Pending Drafts</span>
            <InboxIcon width={16} height={16} className="text-amber-400" />
          </div>
          <p className="font-serif text-4xl text-stone-50">{pendingDrafts}</p>
          <p className="text-xs text-stone-500 mt-1">
            {approvedCount} approved &amp; sent
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-stone-900/80 p-5">
          <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
            <span>Silent / Unanswered</span>
            <AlertTriangleIcon width={16} height={16} className="text-rose-400" />
          </div>
          <p className="font-serif text-4xl text-rose-300">{silentCount}</p>
          <p className="text-xs text-stone-500 mt-1">
            Not covered in House Book
          </p>
        </div>

        <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-5">
          <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
            <span>House Book Sections</span>
            <BookOpenIcon width={16} height={16} className="text-amber-400" />
          </div>
          <p className="font-serif text-4xl text-stone-50">{sections.length}</p>
          <p className="text-xs text-stone-500 mt-1">
            Cited as [HB-01]…[HB-{String(sections.length).padStart(2, "0")}]
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/25 bg-stone-900/80 p-5">
          <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
            <span>Auto-Send Safety</span>
            <LockIcon width={16} height={16} className="text-emerald-400" />
          </div>
          <p className="font-serif text-3xl text-emerald-400 mt-1">Locked ON</p>
          <p className="text-xs text-stone-500 mt-2">
            Human approval mandatory
          </p>
        </div>
      </div>

      {/* Main Two-Column Content */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Recent Guest Queue */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-800 bg-stone-900/70 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-800 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl text-stone-100">Recent Guest Queue</h2>
              <p className="text-xs text-stone-400">
                Grounded drafts waiting for front-desk review
              </p>
            </div>
            <Link
              href="/app/inbox"
              className="text-xs font-medium text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              View all <ArrowRightIcon width={13} height={13} />
            </Link>
          </div>

          <div className="divide-y divide-stone-800/80">
            {threads.slice(0, 5).map((thread) => (
              <Link
                key={thread.id}
                href={`/app/inbox?thread=${encodeURIComponent(thread.id)}`}
                className="block px-5 py-4 hover:bg-stone-800/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium text-stone-100 truncate">
                      {thread.guestName}
                    </span>
                    <span className="text-xs text-stone-500 hidden sm:inline">
                      {thread.room} • {thread.channel}
                    </span>
                  </div>
                  {thread.status === "silent" ? (
                    <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                      SILENT
                    </span>
                  ) : thread.status === "approved" ? (
                    <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <CheckCircleIcon width={11} height={11} />
                      Approved
                    </span>
                  ) : (
                    <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Draft
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-400 line-clamp-2">{thread.question}</p>
                <div className="flex items-center gap-2 mt-2 text-[11px] text-stone-500">
                  <span>{thread.receivedAt}</span>
                  {thread.citations.map((c) => (
                    <span
                      key={c.id}
                      className="font-mono px-1.5 py-0.5 rounded bg-stone-950 border border-stone-800 text-amber-400"
                    >
                      [{c.id}]
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* House Book Coverage */}
        <div className="lg:col-span-5 rounded-2xl border border-stone-800 bg-stone-900/70 p-5 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="font-serif text-xl text-stone-100">House Book Coverage</h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Only these categories can ground concierge replies
            </p>

            <div className="mt-5 space-y-3">
              {(Object.keys(CATEGORY_LABELS) as HouseBookCategory[]).map((cat) => {
                const count = categoryCounts[cat];
                return (
                  <div
                    key={cat}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-stone-950/70 border border-stone-800"
                  >
                    <span className="text-sm text-stone-200">{CATEGORY_LABELS[cat]}</span>
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded ${
                        count > 0
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/25"
                          : "bg-stone-800 text-stone-500"
                      }`}
                    >
                      {count} {count === 1 ? "section" : "sections"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href="/app/house-book"
            className="w-full text-center py-2.5 rounded-lg text-sm font-medium bg-stone-800 border border-stone-700 text-stone-100 hover:bg-stone-700 transition-colors"
          >
            Manage House Book sections
          </Link>
        </div>
      </div>
    </div>
  );
}
