"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Search,
  Tag,
  X,
} from "lucide-react";
import { MATERIALS, MODULES } from "@/lib/sample-data";
import type { MaterialItem } from "@/lib/types";

const BOOKMARK_KEY = "mupa_material_bookmarks_v1";

const MODULE_ACCENTS: Record<
  string,
  { badge: string; border: string; dot: string; heading: string }
> = {
  kardiovaskular: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    border: "border-l-rose-500",
    dot: "bg-rose-500",
    heading: "text-rose-700",
  },
  infeksi: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-l-emerald-500",
    dot: "bg-emerald-500",
    heading: "text-emerald-700",
  },
  "cerna-nafas": {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    border: "border-l-sky-500",
    dot: "bg-sky-500",
    heading: "text-sky-700",
  },
  "endokrin-saraf": {
    badge: "bg-violet-50 text-violet-700 border-violet-200",
    border: "border-l-violet-500",
    dot: "bg-violet-500",
    heading: "text-violet-700",
  },
  "kalkulasi-resep": {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    border: "border-l-amber-500",
    dot: "bg-amber-500",
    heading: "text-amber-800",
  },
  "manajemen-ekonomi": {
    badge: "bg-teal-50 text-teal-700 border-teal-200",
    border: "border-l-teal-500",
    dot: "bg-teal-500",
    heading: "text-teal-700",
  },
  "industri-qc": {
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    border: "border-l-indigo-500",
    dot: "bg-indigo-500",
    heading: "text-indigo-700",
  },
};

const DEFAULT_ACCENT = {
  badge: "bg-slate-100 text-slate-700 border-slate-200",
  border: "border-l-slate-400",
  dot: "bg-slate-400",
  heading: "text-slate-700",
};

interface ParsedPoint {
  text: string;
  children: string[];
}

function parseMaterialContent(raw: string): ParsedPoint[] {
  const lines = raw.split(/\r?\n/);
  const points: ParsedPoint[] = [];

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const isSubItem = /^\s{2,}[-•]\s*/.test(rawLine);
    const cleaned = rawLine.replace(/^\s*[-•]\s*/, "").trim();
    if (!cleaned) continue;

    if (isSubItem && points.length > 0) {
      points[points.length - 1].children.push(cleaned);
    } else {
      points.push({ text: cleaned, children: [] });
    }
  }
  return points;
}

function renderFormattedLine(text: string) {
  // Pisahkan bagian label sebelum titik dua pertama agar mudah dipindai
  const colonIdx = text.indexOf(":");
  if (colonIdx > 0 && colonIdx <= 48 && !text.slice(0, colonIdx).includes("→")) {
    const label = text.slice(0, colonIdx).trim();
    const rest = text.slice(colonIdx + 1).trim();
    return (
      <>
        <strong className="font-semibold text-slate-900">{label}:</strong>{" "}
        <span className="text-slate-700">{rest}</span>
      </>
    );
  }
  return <span className="text-slate-700">{text}</span>;
}

export default function MateriPage() {
  const [query, setQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState("all");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BOOKMARK_KEY);
      if (saved) setBookmarks(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const moduleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of MODULES) map[m.id] = m.title;
    return map;
  }, []);

  const moduleCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of MATERIALS) {
      counts[m.moduleId] = (counts[m.moduleId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const bookmarkCount = useMemo(
    () => MATERIALS.filter((m) => bookmarks[m.id]).length,
    [bookmarks]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MATERIALS.filter((item) => {
      if (onlyBookmarked && !bookmarks[item.id]) return false;
      const matchModule =
        selectedModule === "all" || item.moduleId === selectedModule;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchModule && matchQuery;
    });
  }, [query, selectedModule, onlyBookmarked, bookmarks]);

  const allCollapsed =
    filtered.length > 0 && filtered.every((item) => collapsed[item.id]);

  const handleToggleAll = () => {
    if (allCollapsed) {
      setCollapsed({});
    } else {
      const next: Record<string, boolean> = {};
      for (const item of filtered) next[item.id] = true;
      setCollapsed(next);
    }
  };

  const jumpToTopic = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: false }));
    const el = document.getElementById(`materi-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ringkasan Materi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Catatan inti lintas 7 modul profesi apoteker — terstruktur untuk baca cepat sebelum ujian.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700">
            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
            {MATERIALS.length} Topik
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-800">
            <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
            {bookmarkCount} Disimpan
          </span>
        </div>
      </div>

      {/* Pencarian & Filter Chips */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari obat, rumus, regulasi, atau tag (mis. PERKI, warfarin, EOQ)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pl-9 pr-9 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleAll}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {allCollapsed ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Buka Semua
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Ringkas Semua
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedModule("all");
              setOnlyBookmarked(false);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              selectedModule === "all" && !onlyBookmarked
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            Semua ({MATERIALS.length})
          </button>

          <button
            type="button"
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              onlyBookmarked
                ? "border-amber-400 bg-amber-100 text-amber-900"
                : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/60"
            }`}
          >
            <Bookmark
              className="h-3 w-3"
              fill={onlyBookmarked ? "currentColor" : "none"}
            />
            Disimpan ({bookmarkCount})
          </button>

          {MODULES.map((m) => {
            const active = selectedModule === m.id;
            const shortName = m.title.split(",")[0].split("&")[0].trim();
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModule(active ? "all" : m.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {shortName} ({moduleCounts[m.id] ?? 0})
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout 2 Kolom: Daftar Isi Sticky + Konten Ringkasan */}
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Sidebar Daftar Isi (Desktop) */}
        <aside className="hidden h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-20 lg:block">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Daftar Topik ({filtered.length})
          </p>
          {filtered.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">Tidak ada topik cocok.</p>
          ) : (
            <nav className="mt-3 max-h-[65vh] space-y-1 overflow-y-auto pr-1">
              {filtered.map((item) => {
                const accent = MODULE_ACCENTS[item.moduleId] ?? DEFAULT_ACCENT;
                const isSaved = Boolean(bookmarks[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToTopic(item.id)}
                    className="group flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-slate-50"
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accent.dot}`}
                    />
                    <span className="flex-1 leading-snug text-slate-700 group-hover:text-slate-900">
                      {item.title}
                    </span>
                    {isSaved && (
                      <Bookmark className="mt-0.5 h-3 w-3 shrink-0 fill-amber-500 text-amber-500" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </aside>

        {/* Daftar Kartu Materi */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                Tidak ada materi yang cocok dengan filter saat ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedModule("all");
                  setOnlyBookmarked(false);
                }}
                className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            filtered.map((item: MaterialItem) => {
              const accent = MODULE_ACCENTS[item.moduleId] ?? DEFAULT_ACCENT;
              const isBookmarked = Boolean(bookmarks[item.id]);
              const isCollapsed = Boolean(collapsed[item.id]);
              const points = parseMaterialContent(item.content);

              return (
                <article
                  key={item.id}
                  id={`materi-${item.id}`}
                  className={`scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 border-l-4 ${accent.border} bg-white shadow-sm transition hover:shadow-md`}
                >
                  {/* Header Kartu */}
                  <div className="flex items-start justify-between gap-3 p-5 sm:px-6">
                    <button
                      type="button"
                      onClick={() => toggleCollapse(item.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${accent.badge}`}
                        >
                          {moduleMap[item.moduleId] ?? item.moduleId}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {points.length} poin inti
                        </span>
                      </div>
                      <h2 className="mt-2 text-base font-bold leading-snug text-slate-900 sm:text-lg">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                        {item.summary}
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        className={`rounded-lg border p-2 transition ${
                          isBookmarked
                            ? "border-amber-300 bg-amber-50 text-amber-600"
                            : "border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                        }`}
                        aria-label={
                          isBookmarked ? "Hapus bookmark" : "Simpan bookmark"
                        }
                        title={
                          isBookmarked ? "Hapus dari disimpan" : "Simpan materi"
                        }
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={isBookmarked ? "currentColor" : "none"}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                        aria-label={
                          isCollapsed ? "Tampilkan isi" : "Sembunyikan isi"
                        }
                      >
                        {isCollapsed ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronUp className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Isi Poin Terstruktur */}
                  {!isCollapsed && (
                    <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-4 sm:px-6">
                      <ul className="space-y-2.5">
                        {points.map((pt, idx) => (
                          <li key={idx} className="text-[13.5px] leading-relaxed">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${accent.dot}`}
                              />
                              <div className="min-w-0 flex-1">
                                {renderFormattedLine(pt.text)}

                                {pt.children.length > 0 && (
                                  <ul className="mt-2 space-y-1.5 border-l-2 border-slate-200 pl-3.5">
                                    {pt.children.map((sub, sIdx) => (
                                      <li
                                        key={sIdx}
                                        className="text-[13px] leading-relaxed text-slate-700"
                                      >
                                        {renderFormattedLine(sub)}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>

                      {/* Tag Klikable */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-3">
                        <Tag className="mr-0.5 h-3 w-3 text-slate-400" />
                        {item.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setQuery(tag)}
                            className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
