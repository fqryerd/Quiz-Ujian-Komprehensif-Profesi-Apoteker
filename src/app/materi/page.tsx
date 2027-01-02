"use client";

import { useMemo, useState } from "react";
import { Bookmark, Search } from "lucide-react";
import { MATERIALS, MODULES } from "@/lib/sample-data";

export default function MateriPage() {
  const [query, setQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState("all");
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MATERIALS.filter((item) => {
      const matchModule = selectedModule === "all" || item.moduleId === selectedModule;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchModule && matchQuery;
    });
  }, [query, selectedModule]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Materi Pembelajaran</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kumpulan ringkasan dan poin penting per modul. Kirim materi untuk menambahkan topik baru.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul materi, ringkasan, atau tag..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
        >
          <option value="all">Semua Modul</option>
          {MODULES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Tidak ada materi yang cocok dengan pencarian.
          </div>
        ) : (
          filtered.map((item) => {
            const isBookmarked = Boolean(bookmarks[item.id]);
            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{item.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBookmarks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className={`rounded-lg border p-2 transition ${
                      isBookmarked
                        ? "border-amber-300 bg-amber-50 text-amber-600"
                        : "border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                    }`}
                    aria-label="Bookmark materi"
                  >
                    <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {item.content}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
