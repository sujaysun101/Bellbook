"use client";

import * as React from "react";
import { useAuth } from "@/components/auth-context";
import {
  CATEGORY_LABELS,
  DEFAULT_HOUSE_BOOK_SECTIONS,
  nextSectionId,
  type HouseBookCategory,
  type HouseBookSection,
} from "@/lib/house-book";
import { loadHouseBook, saveHouseBook } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpenIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "@/lib/icons";

const CATEGORIES = Object.keys(CATEGORY_LABELS) as HouseBookCategory[];

export default function HouseBookPage() {
  const { user } = useAuth();
  const [sections, setSections] = React.useState<HouseBookSection[]>([]);
  const [filterCat, setFilterCat] = React.useState<"all" | HouseBookCategory>("all");
  const [search, setSearch] = React.useState("");
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [formCategory, setFormCategory] = React.useState<HouseBookCategory>("policies");
  const [formTitle, setFormTitle] = React.useState("");
  const [formBody, setFormBody] = React.useState("");

  React.useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setSections(loadHouseBook(user.id));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user]);

  function persist(next: HouseBookSection[]) {
    setSections(next);
    if (user) saveHouseBook(user.id, next);
  }

  function openNew() {
    setEditingId(null);
    setFormCategory("policies");
    setFormTitle("");
    setFormBody("");
    setEditorOpen(true);
  }

  function openEdit(sec: HouseBookSection) {
    setEditingId(sec.id);
    setFormCategory(sec.category);
    setFormTitle(sec.title);
    setFormBody(sec.body);
    setEditorOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim() || !formBody.trim()) return;
    const today = new Date().toISOString().slice(0, 10);

    if (editingId) {
      persist(
        sections.map((s) =>
          s.id === editingId
            ? {
                ...s,
                category: formCategory,
                title: formTitle.trim(),
                body: formBody.trim(),
                updatedAt: today,
              }
            : s,
        ),
      );
    } else {
      const id = nextSectionId(sections);
      persist([
        ...sections,
        {
          id,
          category: formCategory,
          title: formTitle.trim(),
          body: formBody.trim(),
          updatedAt: today,
        },
      ]);
    }
    setEditorOpen(false);
  }

  function handleDelete(id: string) {
    persist(sections.filter((s) => s.id !== id));
  }

  function handleResetSample() {
    persist(DEFAULT_HOUSE_BOOK_SECTIONS);
  }

  const filtered = sections.filter((s) => {
    const matchesCat = filterCat === "all" || s.category === filterCat;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.id.toLowerCase().includes(q) ||
      s.title.toLowerCase().includes(q) ||
      s.body.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
            Source of Truth
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-50 mt-1">
            House Book Manager
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Every section receives a stable citation ID (like{" "}
            <span className="font-mono text-amber-400">[HB-01]</span>). Bellbook answers
            strictly from these entries.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetSample}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-stone-400 border border-stone-800 hover:bg-stone-900 hover:text-stone-200 transition-colors cursor-pointer"
          >
            Reset sample
          </button>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <PlusIcon width={16} height={16} />
            <span>Add section</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filterCat === "all"
                ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                : "bg-stone-900 text-stone-400 border border-stone-800 hover:text-stone-200"
            }`}
          >
            All ({sections.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                filterCat === cat
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/35"
                  : "bg-stone-900 text-stone-400 border border-stone-800 hover:text-stone-200"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <SearchIcon
            width={15}
            height={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sections or [HB-01]..."
            className="pl-9 bg-stone-900 border-stone-800 text-stone-100 placeholder:text-stone-500"
          />
        </div>
      </div>

      {/* Editor Modal / Panel */}
      {editorOpen && (
        <div className="rounded-2xl border border-amber-500/40 bg-stone-900 p-6 shadow-xl shadow-black/40">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-stone-100">
              {editingId ? `Edit Section [${editingId}]` : `New Section [${nextSectionId(sections)}]`}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="p-1.5 rounded-md text-stone-400 hover:text-stone-100 hover:bg-stone-800 cursor-pointer"
              aria-label="Close editor"
            >
              <XIcon width={18} height={18} />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="hb-title" className="text-xs text-stone-300">
                  Section Title
                </Label>
                <Input
                  id="hb-title"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g., EV Charging & Parking"
                  className="bg-stone-950 border-stone-700 text-stone-100"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hb-cat" className="text-xs text-stone-300">
                  Category
                </Label>
                <select
                  id="hb-cat"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as HouseBookCategory)}
                  className="w-full h-10 rounded-md bg-stone-950 border border-stone-700 px-3 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hb-body" className="text-xs text-stone-300">
                Verified Property Information
              </Label>
              <Textarea
                id="hb-body"
                required
                rows={4}
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
                placeholder="Write the exact policy, hours, fees, or recommendations Bellbook is allowed to cite."
                className="bg-stone-950 border-stone-700 text-stone-100"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-stone-300 border border-stone-700 hover:bg-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 cursor-pointer"
              >
                {editingId ? "Save changes" : "Add to House Book"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sections Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-stone-800 bg-stone-900/50 p-12 text-center space-y-3">
          <BookOpenIcon width={28} height={28} className="mx-auto text-stone-600" />
          <p className="text-stone-300 font-medium">No matching House Book sections</p>
          <p className="text-xs text-stone-500">
            Add a section so Bellbook can ground guest answers instead of staying silent.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((sec) => (
            <div
              key={sec.id}
              className="rounded-xl border border-stone-800 bg-stone-900/75 p-5 flex flex-col justify-between gap-4 hover:border-stone-700 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      [{sec.id}]
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-800 text-stone-300">
                      {CATEGORY_LABELS[sec.category]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(sec)}
                      className="p-1.5 rounded-md text-stone-400 hover:text-amber-400 hover:bg-stone-800 transition-colors cursor-pointer"
                      aria-label={`Edit ${sec.id}`}
                    >
                      <PencilIcon width={14} height={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(sec.id)}
                      className="p-1.5 rounded-md text-stone-400 hover:text-rose-400 hover:bg-stone-800 transition-colors cursor-pointer"
                      aria-label={`Delete ${sec.id}`}
                    >
                      <TrashIcon width={14} height={14} />
                    </button>
                  </div>
                </div>

                <h3 className="font-serif text-xl text-stone-100">{sec.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{sec.body}</p>
              </div>

              <p className="text-[11px] text-stone-500 pt-2 border-t border-stone-800/70">
                Updated {sec.updatedAt}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
