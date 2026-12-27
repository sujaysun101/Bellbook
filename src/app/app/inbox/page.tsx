"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import {
  answerFromHouseBook,
  type Citation,
  type GuestThread,
  type HouseBookSection,
  type ThreadStatus,
} from "@/lib/house-book";
import {
  loadHouseBook,
  loadInboxThreads,
  loadPropertyProfile,
  saveInboxThreads,
} from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangleIcon,
  BookOpenIcon,
  CheckCircleIcon,
  LockIcon,
  PlusIcon,
  SendIcon,
  SparklesIcon,
  XIcon,
} from "@/lib/icons";

const SUGGESTED_QUESTIONS = [
  "Can I get a late checkout until noon?",
  "What time is breakfast served?",
  "Do you have a Tesla EV charger or bike rentals?",
  "What is your cancellation policy?",
];

function InboxContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const requestedThreadId = searchParams.get("thread");

  const [sections, setSections] = React.useState<HouseBookSection[]>([]);
  const [threads, setThreads] = React.useState<GuestThread[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<"all" | ThreadStatus>("all");
  const [draftEditor, setDraftEditor] = React.useState("");
  const [composerOpen, setComposerOpen] = React.useState(false);
  const [guestName, setGuestName] = React.useState("Samira Patel");
  const [room, setRoom] = React.useState("Room 5 (Garden)");
  const [channel, setChannel] = React.useState<GuestThread["channel"]>("SMS");
  const [newQuestion, setNewQuestion] = React.useState("");
  const [generating, setGenerating] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      const loadedSections = loadHouseBook(user.id);
      const loadedThreads = loadInboxThreads(user.id);
      setSections(loadedSections);
      setThreads(loadedThreads);
      const initialId =
        requestedThreadId && loadedThreads.some((t) => t.id === requestedThreadId)
          ? requestedThreadId
          : loadedThreads[0]?.id || null;
      setSelectedId(initialId);
      const initialThread = loadedThreads.find((t) => t.id === initialId);
      if (initialThread) {
        setDraftEditor(initialThread.draftReply);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user, requestedThreadId]);

  const selectedThread = React.useMemo(
    () => threads.find((t) => t.id === selectedId) || null,
    [threads, selectedId],
  );

  function selectThread(thread: GuestThread) {
    setSelectedId(thread.id);
    setDraftEditor(thread.draftReply);
  }

  function persistThreads(next: GuestThread[]) {
    setThreads(next);
    if (user) saveInboxThreads(user.id, next);
  }

  async function handleAskQuestion(e: React.FormEvent) {
    e.preventDefault();
    const q = newQuestion.trim();
    if (!q || !user) return;
    setGenerating(true);

    let draftReply = "";
    let citations: Citation[] = [];
    let grounded = false;
    let silent = true;

    try {
      const profile = loadPropertyProfile(user.id, user.innName);
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          sections,
          propertyProfile: profile,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          draftReply: string;
          citations: Citation[];
          grounded: boolean;
          silent: boolean;
        };
        draftReply = data.draftReply;
        citations = data.citations;
        grounded = data.grounded;
        silent = data.silent;
      } else {
        const fallback = answerFromHouseBook(q, sections);
        draftReply = fallback.draftReply;
        citations = fallback.citations;
        grounded = fallback.grounded;
        silent = fallback.silent;
      }
    } catch {
      const fallback = answerFromHouseBook(q, sections);
      draftReply = fallback.draftReply;
      citations = fallback.citations;
      grounded = fallback.grounded;
      silent = fallback.silent;
    } finally {
      setGenerating(false);
    }

    const thread: GuestThread = {
      id: `thr-${Date.now()}`,
      guestName: guestName.trim() || "Guest",
      room: room.trim() || "Front Desk",
      channel,
      question: q,
      receivedAt: "Just now",
      status: silent ? "silent" : "draft",
      draftReply: silent ? "" : draftReply,
      citations,
      grounded,
      silent,
    };

    const next = [thread, ...threads];
    persistThreads(next);
    selectThread(thread);
    setNewQuestion("");
    setComposerOpen(false);
  }

  function handleSaveDraftText() {
    if (!selectedThread) return;
    persistThreads(
      threads.map((t) =>
        t.id === selectedThread.id ? { ...t, draftReply: draftEditor } : t,
      ),
    );
  }

  function handleApproveSend() {
    if (!selectedThread || !draftEditor.trim()) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    persistThreads(
      threads.map((t) =>
        t.id === selectedThread.id
          ? {
              ...t,
              draftReply: draftEditor.trim(),
              status: "approved",
              approvedAt: `Today, ${nowLabel}`,
              approvedBy: user?.name || "Innkeeper",
            }
          : t,
      ),
    );
  }

  function handleReturnToDraft() {
    if (!selectedThread) return;
    persistThreads(
      threads.map((t) =>
        t.id === selectedThread.id
          ? {
              ...t,
              status: t.silent ? "silent" : "draft",
              approvedAt: undefined,
              approvedBy: undefined,
            }
          : t,
      ),
    );
  }

  const filteredThreads = threads.filter(
    (t) => statusFilter === "all" || t.status === statusFilter,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
            Human-in-the-Loop Queue
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-50 mt-1">
            Guest Concierge &amp; Draft Approval
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Grounded answers cite your House Book. Ungrounded questions stay{" "}
            <span className="text-rose-300 font-medium">SILENT</span> until staff replies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors cursor-pointer"
        >
          <PlusIcon width={16} height={16} />
          <span>Simulate guest question</span>
        </button>
      </div>

      {/* New Guest Question Composer */}
      {composerOpen && (
        <div className="rounded-2xl border border-amber-500/40 bg-stone-900 p-5 sm:p-6 shadow-xl shadow-black/40">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl text-stone-100">
              Test a Guest Question Against Your House Book
            </h2>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="p-1.5 rounded-md text-stone-400 hover:text-stone-100 hover:bg-stone-800 cursor-pointer"
            >
              <XIcon width={17} height={17} />
            </button>
          </div>

          <form onSubmit={(e) => void handleAskQuestion(e)} className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="g-name" className="text-xs text-stone-300">
                  Guest name
                </Label>
                <Input
                  id="g-name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="bg-stone-950 border-stone-700 text-stone-100"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="g-room" className="text-xs text-stone-300">
                  Room
                </Label>
                <Input
                  id="g-room"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="bg-stone-950 border-stone-700 text-stone-100"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="g-channel" className="text-xs text-stone-300">
                  Channel
                </Label>
                <select
                  id="g-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as GuestThread["channel"])}
                  className="w-full h-10 rounded-md bg-stone-950 border border-stone-700 px-3 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="SMS">SMS</option>
                  <option value="Email">Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Web">Web</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="g-question" className="text-xs text-stone-300">
                Guest question
              </Label>
              <Textarea
                id="g-question"
                required
                rows={2}
                value={newQuestion}
                maxLength={1500}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="Ask something in your House Book (or something missing to see SILENT guard)..."
                className="bg-stone-950 border-stone-700 text-stone-100"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setNewQuestion(q)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-stone-950 border border-stone-800 text-amber-400 hover:border-amber-500/40 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                disabled={generating || !newQuestion.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 disabled:opacity-60 cursor-pointer"
              >
                <SparklesIcon width={15} height={15} />
                <span>{generating ? "Grounding draft..." : "Generate grounded draft"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: "all", label: `All (${threads.length})` },
              {
                key: "draft",
                label: `Pending Draft (${threads.filter((t) => t.status === "draft").length})`,
              },
              {
                key: "silent",
                label: `SILENT (${threads.filter((t) => t.status === "silent").length})`,
              },
              {
                key: "approved",
                label: `Approved (${threads.filter((t) => t.status === "approved").length})`,
              },
            ] as const
          ).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === key
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                  : "bg-stone-900 text-stone-400 border border-stone-800 hover:text-stone-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
          <LockIcon width={13} height={13} />
          Auto-Send Locked ON — Approval required
        </span>
      </div>

      {/* Split Queue View */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Thread list */}
        <div className="lg:col-span-5 rounded-2xl border border-stone-800 bg-stone-900/70 overflow-hidden divide-y divide-stone-800/80 max-h-[640px] overflow-y-auto">
          {filteredThreads.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500">
              No guest threads match this filter.
            </div>
          ) : (
            filteredThreads.map((t) => {
              const active = t.id === selectedId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectThread(t)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    active ? "bg-amber-500/10" : "hover:bg-stone-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-medium text-stone-100 truncate">
                      {t.guestName}
                    </span>
                    {t.status === "silent" ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        SILENT
                      </span>
                    ) : t.status === "approved" ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        APPROVED
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        DRAFT
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500 mb-1.5">
                    {t.room} • {t.channel} • {t.receivedAt}
                  </p>
                  <p className="text-xs text-stone-300 line-clamp-2">{t.question}</p>
                </button>
              );
            })
          )}
        </div>

        {/* Thread detail & draft review */}
        <div className="lg:col-span-7">
          {!selectedThread ? (
            <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-12 text-center text-sm text-stone-500">
              Select a guest question to review its grounded draft and citations.
            </div>
          ) : (
            <div className="rounded-2xl border border-stone-800 bg-stone-900/80 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-800">
                <div>
                  <h2 className="font-serif text-2xl text-stone-100">
                    {selectedThread.guestName}
                  </h2>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {selectedThread.room} • via {selectedThread.channel} •{" "}
                    {selectedThread.receivedAt}
                  </p>
                </div>

                {selectedThread.status === "approved" ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                    <CheckCircleIcon width={14} height={14} />
                    Approved &amp; Sent
                  </span>
                ) : selectedThread.silent ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
                    <AlertTriangleIcon width={14} height={14} />
                    SILENT — Not in House Book
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium">
                    <LockIcon width={13} height={13} />
                    Draft awaiting staff approval
                  </span>
                )}
              </div>

              {/* Guest Question */}
              <div className="rounded-xl bg-stone-950/70 border border-stone-800 p-4 space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                  Guest Question
                </p>
                <p className="text-sm text-stone-100 leading-relaxed">
                  {selectedThread.question}
                </p>
              </div>

              {/* Silent warning banner */}
              {selectedThread.silent && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-rose-200">
                    <AlertTriangleIcon width={16} height={16} />
                    <span>SILENT — Not in House Book</span>
                  </div>
                  <p className="text-xs text-rose-200/80 leading-relaxed">
                    Bellbook refused to guess or call an LLM because no House Book section
                    matched this question. Write a verified reply below or add a new
                    section to your House Book so future guests get cited drafts.
                  </p>
                  <Link
                    href="/app/house-book"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 pt-1"
                  >
                    <BookOpenIcon width={13} height={13} />
                    Add missing policy to House Book →
                  </Link>
                </div>
              )}

              {/* Citations */}
              {selectedThread.citations.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
                    Cited House Book Sources
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedThread.citations.map((c) => (
                      <Link
                        key={c.id}
                        href="/app/house-book"
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-950 border border-amber-500/30 text-xs text-stone-200 hover:border-amber-400 transition-colors"
                      >
                        <span className="font-mono font-semibold text-amber-400">
                          [{c.id}]
                        </span>
                        <span>{c.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Editable Draft Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="draft-reply" className="text-xs text-stone-300">
                    Staff-reviewed draft reply
                  </Label>
                  {selectedThread.approvedAt && (
                    <span className="text-[11px] text-emerald-400">
                      Approved {selectedThread.approvedAt} by {selectedThread.approvedBy}
                    </span>
                  )}
                </div>
                <Textarea
                  id="draft-reply"
                  placeholder={selectedThread.silent ? "Write a verified reply for the guest" : undefined}
                  rows={5}
                  value={draftEditor}
                  onChange={(e) => setDraftEditor(e.target.value)}
                  disabled={selectedThread.status === "approved"}
                  className="bg-stone-950 border-stone-700 text-stone-100 leading-relaxed disabled:opacity-75"
                />
              </div>

              {/* Approval Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-800">
                <span className="text-[11px] text-stone-500">
                  {selectedThread.status === "approved"
                    ? "Logged as staff-approved (demo send)."
                    : "Requires explicit staff click to move from Draft → Approved/Sent."}
                </span>

                <div className="flex items-center gap-2">
                  {selectedThread.status === "approved" ? (
                    <button
                      type="button"
                      onClick={handleReturnToDraft}
                      className="px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-700 text-stone-300 hover:bg-stone-800 cursor-pointer"
                    >
                      Re-open as draft
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleSaveDraftText}
                        className="px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-700 text-stone-300 hover:bg-stone-800 cursor-pointer"
                      >
                        Save draft
                      </button>
                      <button
                        type="button"
                        onClick={handleApproveSend}
                        disabled={!draftEditor.trim()}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                      >
                        <SendIcon width={14} height={14} />
                        <span>Approve &amp; Mark Sent</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InboxPage() {
  return (
    <React.Suspense
      fallback={
        <div className="text-sm text-stone-400 py-12 text-center">
          Loading Guest Inbox...
        </div>
      }
    >
      <InboxContent />
    </React.Suspense>
  );
}
