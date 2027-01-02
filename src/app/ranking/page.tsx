"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Award, Clock, RefreshCw, Trophy, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { QUIZ_PACKAGES } from "@/lib/quiz-packages";

interface LeaderboardRow {
  rank_position: number;
  user_id: string;
  display_name: string;
  package_id: string;
  score: number;
  total_questions: number;
  percentage: number;
  duration_seconds: number;
  submitted_at: string;
}

type FilterPkg = "paket-1" | "paket-2" | "paket-3";

function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}j ${m}m ${s}d`;
  if (m > 0) return `${m}m ${s}d`;
  return `${s}d`;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function RankingPage() {
  const supabaseReady = isSupabaseConfigured();
  const [selectedPkg, setSelectedPkg] = useState<FilterPkg>("paket-1");
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async (pkgId: FilterPkg) => {
    setErrorMsg(null);
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      setRows([]);
      return;
    }

    setLoading(true);
    const [{ data: userRes }, { data, error }] = await Promise.all([
      supabase.auth.getUser(),
      supabase.rpc("get_quiz_leaderboard", { p_package_id: pkgId }),
    ]);

    setCurrentUserId(userRes.user?.id ?? null);

    if (error) {
      setErrorMsg(
        `Gagal memuat peringkat (${error.message}). Pastikan fungsi SQL get_quiz_leaderboard sudah dijalankan di Supabase SQL Editor.`
      );
      setRows([]);
    } else {
      setRows((data as LeaderboardRow[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadLeaderboard(selectedPkg);
  }, [selectedPkg, loadLeaderboard]);

  const myRank = useMemo(
    () => rows.find((r) => currentUserId && r.user_id === currentUserId) ?? null,
    [rows, currentUserId]
  );

  const topThree = rows.slice(0, 3);
  const activePkgMeta =
    QUIZ_PACKAGES.find((p) => p.id === selectedPkg) ?? QUIZ_PACKAGES[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
            <Trophy className="h-6 w-6 text-amber-500" />
            Peringkat Ujian CBT
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Diurutkan berdasarkan nilai tertinggi; jika skor sama, waktu pengerjaan tercepat berada di atas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadLeaderboard(selectedPkg)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Perbarui
        </button>
      </div>

      {/* Tab Paket */}
      <div className="flex flex-wrap items-center gap-2">
        {QUIZ_PACKAGES.map((pkg) => {
          const active = selectedPkg === pkg.id;
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => setSelectedPkg(pkg.id)}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {pkg.title.split("—")[0].trim()} ({pkg.totalQuestions} Soal)
            </button>
          );
        })}
      </div>

      {!supabaseReady && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Supabase belum terhubung. Peringkat membutuhkan koneksi Supabase.
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          {errorMsg}
        </div>
      )}

      {/* Peringkat Saya */}
      {myRank && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              #{myRank.rank_position}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Peringkat Kamu • {activePkgMeta.title.split("—")[0].trim()}
              </p>
              <p className="text-sm font-bold text-emerald-950">
                {myRank.display_name} — Nilai {Number(myRank.percentage).toFixed(1)} (
                {myRank.score}/{myRank.total_questions})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(myRank.duration_seconds)}
          </div>
        </div>
      )}

      {/* Podium Top 3 */}
      {!loading && topThree.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {topThree.map((row) => {
            const medalStyle =
              row.rank_position === 1
                ? "border-amber-300 bg-amber-50/70"
                : row.rank_position === 2
                  ? "border-slate-300 bg-slate-50"
                  : "border-orange-200 bg-orange-50/60";
            const badgeColor =
              row.rank_position === 1
                ? "bg-amber-500 text-white"
                : row.rank_position === 2
                  ? "bg-slate-500 text-white"
                  : "bg-orange-500 text-white";

            return (
              <div
                key={`${row.user_id}-${row.package_id}`}
                className={`rounded-2xl border-2 p-5 shadow-sm ${medalStyle}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeColor}`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    Juara {row.rank_position}
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    {formatDuration(row.duration_seconds)}
                  </span>
                </div>
                <p className="mt-3 truncate text-base font-bold text-slate-900">
                  {row.display_name}
                  {currentUserId === row.user_id && (
                    <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      Kamu
                    </span>
                  )}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-slate-900">
                    {Number(row.percentage).toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-600">
                    ({row.score} / {row.total_questions} benar)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tabel Lengkap */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            Klasemen {activePkgMeta.title} ({rows.length} peserta)
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Memuat daftar peringkat...
          </div>
        ) : rows.length === 0 ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              Belum ada peserta yang menyelesaikan paket ini.
            </p>
            <Link
              href="/kuis"
              className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              Mulai Ujian CBT
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-white text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-center">Rank</th>
                  <th className="px-4 py-3">Peserta</th>
                  <th className="px-4 py-3 text-right">Nilai</th>
                  <th className="px-4 py-3 text-right">Benar</th>
                  <th className="px-4 py-3 text-right">Durasi</th>
                  <th className="px-4 py-3 text-right">Waktu Selesai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const isMe = currentUserId === row.user_id;
                  return (
                    <tr
                      key={`${row.user_id}-${row.package_id}`}
                      className={isMe ? "bg-emerald-50/70" : "hover:bg-slate-50"}
                    >
                      <td className="px-4 py-3 text-center font-bold text-slate-900">
                        {row.rank_position}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          {row.display_name}
                          {isMe && (
                            <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              Kamu
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {Number(row.percentage).toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700">
                        {row.score} / {row.total_questions}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600">
                        {formatDuration(row.duration_seconds)}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-500">
                        {formatDate(row.submitted_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
