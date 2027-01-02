"use client";

import { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import type { ExamModule, FlashcardItem, FlashcardStatus } from "@/lib/types";

interface FlashcardDeckProps {
  modules: ExamModule[];
  flashcards: FlashcardItem[];
}

export function FlashcardDeck({ modules, flashcards }: FlashcardDeckProps) {
  const [selectedModule, setSelectedModule] = useState("all");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, FlashcardStatus>>({});

  const deck = useMemo(() => {
    if (selectedModule === "all") return flashcards;
    return flashcards.filter((c) => c.moduleId === selectedModule);
  }, [flashcards, selectedModule]);

  const card = deck[index];
  const masteredCount = deck.filter((c) => statuses[c.id] === "hafal").length;
  const progress = deck.length > 0 ? Math.round((masteredCount / deck.length) * 100) : 0;

  const markStatus = (status: FlashcardStatus) => {
    if (!card) return;
    setStatuses((prev) => ({ ...prev, [card.id]: status }));
    setFlipped(false);
    if (index < deck.length - 1) {
      setIndex((i) => i + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <label htmlFor="fc-module" className="text-sm font-medium text-slate-700">
            Modul:
          </label>
          <select
            id="fc-module"
            value={selectedModule}
            onChange={(e) => {
              setSelectedModule(e.target.value);
              setIndex(0);
              setFlipped(false);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Semua Modul ({flashcards.length} kartu)</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-600">
            Hafal: {masteredCount} / {deck.length} ({progress}%)
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {!card ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada flashcard pada modul ini.
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1000 cursor-pointer"
          >
            <div
              className={`transform-style-3d relative min-h-[260px] w-full rounded-2xl border border-slate-200 bg-white shadow-sm transition-transform duration-500 ${
                flipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Depan */}
              <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <span className="mb-3 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Depan · Kartu {index + 1} / {deck.length}
                </span>
                <p className="text-lg font-semibold leading-relaxed text-slate-900">
                  {card.front}
                </p>
                {card.hint && (
                  <p className="mt-4 text-xs text-slate-500">{card.hint}</p>
                )}
              </div>

              {/* Belakang */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-emerald-50 p-8 text-center">
                <span className="mb-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
                  Jawaban / Poin Kunci
                </span>
                <p className="text-lg font-medium leading-relaxed text-emerald-950">
                  {card.back}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => {
                  setIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Kembali
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCw className="h-4 w-4" />
                Balik Kartu
              </button>
              <button
                type="button"
                disabled={index === deck.length - 1}
                onClick={() => {
                  setIndex((i) => Math.min(deck.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Lanjut
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => markStatus("ulangi")}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
              >
                Perlu Ulang
              </button>
              <button
                type="button"
                onClick={() => markStatus("hafal")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="h-4 w-4" />
                Sudah Hafal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
