"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { ExamModule, QuizQuestion } from "@/lib/types";

interface QuizRunnerProps {
  modules: ExamModule[];
  questions: QuizQuestion[];
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function QuizRunner({ modules, questions }: QuizRunnerProps) {
  const [selectedModule, setSelectedModule] = useState<string>("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60); // Default 60 menit

  const filteredQuestions = useMemo(() => {
    if (selectedModule === "all") return questions;
    return questions.filter((q) => q.moduleId === selectedModule);
  }, [questions, selectedModule]);

  useEffect(() => {
    if (submitted || filteredQuestions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, filteredQuestions.length]);

  const currentQuestion = filteredQuestions[currentIndex];

  const score = useMemo(() => {
    return filteredQuestions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctKey ? 1 : 0);
    }, 0);
  }, [filteredQuestions, answers]);

  const resetQuiz = () => {
    setAnswers({});
    setFlagged({});
    setCurrentIndex(0);
    setSubmitted(false);
    setSecondsLeft(Math.max(filteredQuestions.length * 60, 60));
  };

  const toggleFlag = (id: string) => {
    setFlagged((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectOption = (questionId: string, key: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: key }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="module-filter" className="text-sm font-medium text-slate-700">
            Filter Modul:
          </label>
          <select
            id="module-filter"
            value={selectedModule}
            onChange={(e) => {
              setSelectedModule(e.target.value);
              setCurrentIndex(0);
              setAnswers({});
              setFlagged({});
              setSubmitted(false);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Semua Modul ({questions.length} soal)</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
            <Clock className="h-4 w-4 text-emerald-600" />
            {formatTime(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={resetQuiz}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi
          </button>
        </div>
      </div>

      {submitted && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="text-lg font-bold text-emerald-900">Hasil Kuis</h2>
          <p className="mt-1 text-sm text-emerald-800">
            Skor kamu:{" "}
            <span className="font-bold">
              {score} / {filteredQuestions.length}
            </span>{" "}
            (
            {filteredQuestions.length > 0
              ? Math.round((score / filteredQuestions.length) * 100)
              : 0}
            %) — Silakan tinjau pembahasan pada tiap nomor di bawah.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Panel Soal Utama (gaya Moodle) */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {!currentQuestion ? (
            <p className="text-sm text-slate-500">
              Belum ada soal pada modul ini. Kirim materi untuk menambahkan soal.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    Soal {currentIndex + 1} dari {filteredQuestions.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Tingkat kesulitan:{" "}
                    <span className="capitalize font-medium text-slate-700">
                      {currentQuestion.difficulty}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    flagged[currentQuestion.id]
                      ? "border-amber-300 bg-amber-50 text-amber-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {flagged[currentQuestion.id] ? "Ditandai Ragu" : "Tandai Ragu"}
                </button>
              </div>

              <p className="text-base leading-relaxed text-slate-900">
                {currentQuestion.stem}
              </p>

              {currentQuestion.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentQuestion.imageUrl}
                    alt={`Gambar pendukung soal ${currentIndex + 1}`}
                    className="mx-auto max-h-80 w-auto rounded-lg object-contain bg-white"
                  />
                </div>
              )}

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const isSelected = answers[currentQuestion.id] === opt.key;
                  const isCorrect = opt.key === currentQuestion.correctKey;

                  let styleClass =
                    "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40";
                  if (submitted) {
                    if (isCorrect) {
                      styleClass = "border-emerald-400 bg-emerald-50 text-emerald-950";
                    } else if (isSelected && !isCorrect) {
                      styleClass = "border-rose-400 bg-rose-50 text-rose-950";
                    }
                  } else if (isSelected) {
                    styleClass = "border-emerald-500 bg-emerald-50 text-emerald-950";
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion.id, opt.key)}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left text-sm transition ${styleClass}`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                        {opt.key}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                      {submitted && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
                  <p className="font-semibold">
                    Pembahasan (Kunci: {currentQuestion.correctKey})
                  </p>
                  <p className="mt-1 leading-relaxed">{currentQuestion.explanation}</p>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Sebelumnya
                </button>

                {currentIndex < filteredQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((i) =>
                        Math.min(filteredQuestions.length - 1, i + 1)
                      )
                    }
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Selanjutnya
                  </button>
                ) : (
                  !submitted && (
                    <button
                      type="button"
                      onClick={() => setSubmitted(true)}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      Selesai & Nilai
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </section>

        {/* Panel Navigasi Nomor Soal (Quiz Navigation ala Moodle) */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900">Navigasi Kuis</h3>
          <p className="mt-1 text-xs text-slate-500">
            Terjawab: {Object.keys(answers).length} / {filteredQuestions.length}
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {filteredQuestions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = Boolean(answers[q.id]);
              const isFlagged = Boolean(flagged[q.id]);
              const isCorrect = submitted && answers[q.id] === q.correctKey;
              const isWrong = submitted && isAnswered && answers[q.id] !== q.correctKey;

              let btnClass = "border-slate-200 bg-slate-50 text-slate-700";
              if (submitted) {
                if (isCorrect) btnClass = "border-emerald-500 bg-emerald-600 text-white";
                else if (isWrong) btnClass = "border-rose-500 bg-rose-600 text-white";
              } else if (isFlagged) {
                btnClass = "border-amber-400 bg-amber-100 text-amber-900";
              } else if (isAnswered) {
                btnClass = "border-emerald-500 bg-emerald-100 text-emerald-900";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition ${btnClass} ${
                    isCurrent ? "ring-2 ring-slate-900 ring-offset-1" : ""
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-600" />
                  )}
                </button>
              );
            })}
          </div>

          {!submitted && filteredQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="mt-5 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Selesaikan Percobaan
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
