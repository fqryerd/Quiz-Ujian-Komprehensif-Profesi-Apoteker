"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  KeyRound,
  Lock,
  LogIn,
  Play,
  ShieldCheck,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  QUIZ_PACKAGES,
  getQuestionsForPackage,
  type QuizPackageMeta,
} from "@/lib/quiz-packages";
import type { ExamModule, QuizQuestion } from "@/lib/types";

interface QuizRunnerProps {
  modules: ExamModule[];
  questions: QuizQuestion[];
}

interface ActiveSession {
  sessionId?: string;
  packageId: QuizPackageMeta["id"];
  startedAt: number; // epoch ms
  endsAt: number; // epoch ms (locked, cannot be reset)
  durationSeconds: number;
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
  currentIndex: number;
  violationCount?: number;
}

type QuizPhase = "landing" | "attempt" | "summary" | "review";
type ReviewFilter = "all" | "correct" | "wrong" | "unanswered" | "flagged";

const STORAGE_KEY = "mupa_moodle_session_v1";
const MAX_VIOLATIONS = 3;

function formatClock(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDurationReadable(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h} jam ${m} menit ${s} detik`;
  if (m > 0) return `${m} menit ${s} detik`;
  return `${s} detik`;
}

export function QuizRunner({ modules, questions }: QuizRunnerProps) {
  const supabaseReady = isSupabaseConfigured();
  const [phase, setPhase] = useState<QuizPhase>("landing");
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);
  const [hydrated, setHydrated] = useState(false);

  // Token entry state
  const [selectedPkgId, setSelectedPkgId] = useState<QuizPackageMeta["id"]>("paket-1");
  const [tokenInput, setTokenInput] = useState("");
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  // UI state
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [submittedAtMs, setSubmittedAtMs] = useState<number | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [saveLabel, setSaveLabel] = useState<string>("Tersimpan otomatis");
  const [userId, setUserId] = useState<string | null>(null);
  const [completedPackages, setCompletedPackages] = useState<
    Record<string, { score: number; totalQuestions: number }>
  >({});
  const [warningModal, setWarningModal] = useState<{
    count: number;
    reason: string;
  } | null>(null);
  const [autoSubmittedReason, setAutoSubmittedReason] = useState<string | null>(null);
  const [submitSyncMsg, setSubmitSyncMsg] = useState<{
    type: "saved" | "error";
    text: string;
  } | null>(null);

  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const violationCooldownRef = useRef<number>(0);
  const isFinalizingRef = useRef<boolean>(false);
  const wasFullscreenRef = useRef<boolean>(false);
  const sessionRef = useRef<ActiveSession | null>(null);

  const moduleMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of modules) map[m.id] = m.title;
    return map;
  }, [modules]);

  // Restore active session from localStorage & Supabase on mount
  useEffect(() => {
    let active = true;
    setNowMs(Date.now());
    let restored: ActiveSession | null = null;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ActiveSession;
        if (parsed && parsed.packageId && parsed.endsAt) {
          restored = parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }

    if (restored) {
      setSession(restored);
      setSelectedPkgId(restored.packageId);
      setPhase(Date.now() >= restored.endsAt ? "review" : "attempt");
      if (Date.now() >= restored.endsAt) {
        setSubmittedAtMs(restored.endsAt);
      }
    }

    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(async ({ data }) => {
        if (!active) return;
        const uid = data.user?.id ?? null;
        setUserId(uid);

        if (uid) {
          const { data: submittedSessions } = await supabase
            .from("quiz_sessions")
            .select("package_id, score, total_questions")
            .eq("user_id", uid)
            .eq("status", "submitted");

          if (submittedSessions && active) {
            const doneMap: Record<string, { score: number; totalQuestions: number }> = {};
            for (const row of submittedSessions) {
              doneMap[row.package_id] = {
                score: row.score ?? 0,
                totalQuestions: row.total_questions ?? 200,
              };
            }
            setCompletedPackages(doneMap);
          }

          const { data: remoteSessions } = await supabase
            .from("quiz_sessions")
            .select("*")
            .eq("user_id", uid)
            .eq("status", "in_progress")
            .order("started_at", { ascending: false })
            .limit(1);

          const remote = remoteSessions?.[0];
          if (remote && active) {
            const remoteEndsAt = new Date(remote.ends_at).getTime();
            const remoteStartedAt = new Date(remote.started_at).getTime();
            // Always prefer earliest endsAt or remote if no local session
            if (!restored || remote.id === restored.sessionId) {
              const flaggedObj: Record<string, boolean> = {};
              if (Array.isArray(remote.flagged_ids)) {
                for (const id of remote.flagged_ids) flaggedObj[id] = true;
              }
              const merged: ActiveSession = {
                sessionId: remote.id,
                packageId: (remote.package_id as QuizPackageMeta["id"]) || "paket-1",
                startedAt: remoteStartedAt,
                endsAt: remoteEndsAt,
                durationSeconds: remote.duration_seconds || 200 * 60,
                answers: (remote.answers as Record<string, string>) || {},
                flagged: flaggedObj,
                currentIndex: remote.current_index || 0,
              };
              setSession(merged);
              setSelectedPkgId(merged.packageId);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
              if (Date.now() >= remoteEndsAt) {
                setSubmittedAtMs(remoteEndsAt);
                setPhase("review");
              } else {
                setPhase("attempt");
              }
            }
          }
        }
        setHydrated(true);
      });
    } else {
      setHydrated(true);
    }

    return () => {
      active = false;
    };
  }, []);

  // Persist localStorage whenever session changes
  const persistLocal = useCallback((next: ActiveSession) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }, []);

  // Debounced sync to Supabase quiz_sessions
  const queueRemoteSync = useCallback(
    (next: ActiveSession) => {
      if (!next.sessionId || !userId) return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      setSaveLabel("Menyimpan...");
      syncTimerRef.current = setTimeout(async () => {
        const supabase = createClient();
        if (!supabase) return;
        const flaggedIds = Object.keys(next.flagged).filter((k) => next.flagged[k]);
        const { error } = await supabase
          .from("quiz_sessions")
          .update({
            answers: next.answers,
            flagged_ids: flaggedIds,
            current_index: next.currentIndex,
          })
          .eq("id", next.sessionId);
        setSaveLabel(error ? "Tersimpan lokal" : "Tersimpan otomatis");
      }, 600);
    },
    [userId]
  );

  const updateSession = useCallback(
    (updater: (prev: ActiveSession) => ActiveSession) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        persistLocal(next);
        queueRemoteSync(next);
        return next;
      });
    },
    [persistLocal, queueRemoteSync]
  );

  const activePackage = useMemo(() => {
    const pid = session?.packageId ?? selectedPkgId;
    return QUIZ_PACKAGES.find((p) => p.id === pid) ?? QUIZ_PACKAGES[0];
  }, [session?.packageId, selectedPkgId]);

  const packageQuestions = useMemo(() => {
    return getQuestionsForPackage(questions, activePackage.id);
  }, [questions, activePackage.id]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const enterFullscreen = useCallback(async () => {
    try {
      if (typeof document !== "undefined" && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        wasFullscreenRef.current = true;
      }
    } catch {
      // Abaikan jika browser menolak fullscreen otomatis
    }
  }, []);

  // Finalize submission
  const finalizeQuiz = useCallback(async (autoReason?: string) => {
    const currentSession = sessionRef.current ?? session;
    if (!currentSession || isFinalizingRef.current) return;
    isFinalizingRef.current = true;
    const finishedAt = Date.now();
    setShowConfirmSubmit(false);
    setWarningModal(null);
    setAutoSubmittedReason(autoReason ?? null);
    setSubmittedAtMs(finishedAt);
    setPhase("review");

    try {
      if (typeof document !== "undefined" && document.fullscreenElement) {
        await document.exitFullscreen?.();
      }
    } catch {
      // ignore
    }

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }

    const totalScore = packageQuestions.reduce(
      (acc, q) => acc + (currentSession.answers[q.id] === q.correctKey ? 1 : 0),
      0
    );
    setCompletedPackages((prev) => ({
      ...prev,
      [currentSession.packageId]: {
        score: totalScore,
        totalQuestions: packageQuestions.length,
      },
    }));
    const flaggedIds = Object.keys(currentSession.flagged).filter(
      (k) => currentSession.flagged[k]
    );
    const elapsedSeconds = Math.min(
      currentSession.durationSeconds,
      Math.max(1, Math.floor((finishedAt - currentSession.startedAt) / 1000))
    );

    const supabase = createClient();
    if (supabase) {
      const activeUid =
        userId ?? (await supabase.auth.getUser()).data.user?.id ?? null;

      if (!activeUid) {
        setSubmitSyncMsg({
          type: "error",
          text: "Nilai belum tercatat ke Ranking karena sesi login tidak aktif. Silakan login kembali.",
        });
      } else {
        const submittedIso = new Date(finishedAt).toISOString();
        let savedSession = false;
        let lastErr: string | null = null;

        if (currentSession.sessionId) {
          const { data: updatedRows, error: updateErr } = await supabase
            .from("quiz_sessions")
            .update({
              status: "submitted",
              answers: currentSession.answers,
              flagged_ids: flaggedIds,
              score: totalScore,
              submitted_at: submittedIso,
            })
            .eq("id", currentSession.sessionId)
            .select("id");

          if (updateErr) {
            lastErr = updateErr.message;
          } else if (updatedRows && updatedRows.length > 0) {
            savedSession = true;
          }
        }

        // Fallback: jika sessionId hilang atau baris belum ada di Supabase, langsung insert sebagai submitted
        if (!savedSession) {
          const { error: insertErr } = await supabase
            .from("quiz_sessions")
            .insert({
              user_id: activeUid,
              package_id: currentSession.packageId,
              started_at: new Date(currentSession.startedAt).toISOString(),
              ends_at: new Date(currentSession.endsAt).toISOString(),
              duration_seconds: currentSession.durationSeconds,
              answers: currentSession.answers,
              flagged_ids: flaggedIds,
              current_index: currentSession.currentIndex,
              status: "submitted",
              score: totalScore,
              total_questions: packageQuestions.length,
              submitted_at: submittedIso,
            });

          if (!insertErr) {
            savedSession = true;
          } else if (insertErr.code === "23505") {
            savedSession = true;
          } else {
            lastErr = insertErr.message;
          }
        }

        if (savedSession) {
          setSubmitSyncMsg({
            type: "saved",
            text: "Skor kamu berhasil disimpan dan sudah masuk ke halaman Ranking.",
          });
        } else {
          setSubmitSyncMsg({
            type: "error",
            text: `Skor gagal disimpan ke Ranking (${lastErr ?? "kesalahan database"}).`,
          });
        }

        await supabase.from("quiz_attempts").insert({
          user_id: activeUid,
          module_id: currentSession.packageId,
          score: totalScore,
          total_questions: packageQuestions.length,
          duration_seconds: elapsedSeconds,
          answers: currentSession.answers,
          flagged_ids: flaggedIds,
        });
      }
    }
  }, [session, packageQuestions, userId]);

  // Locked non-resettable countdown driven by absolute endsAt
  useEffect(() => {
    if (!session || (phase !== "attempt" && phase !== "summary")) return;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      if (current >= session.endsAt) {
        finalizeQuiz();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session, phase, finalizeQuiz]);

  // Pengawasan ujian: deteksi pindah tab, pindah jendela, keluar layar penuh, blokir copy/shortcut
  useEffect(() => {
    if (phase !== "attempt" && phase !== "summary") return;

    const recordViolation = (reason: string) => {
      if (isFinalizingRef.current) return;
      const now = Date.now();
      if (now - violationCooldownRef.current < 1500) return;
      violationCooldownRef.current = now;

      const currentSession = sessionRef.current;
      if (!currentSession) return;

      const nextCount = (currentSession.violationCount ?? 0) + 1;
      const nextSession: ActiveSession = {
        ...currentSession,
        violationCount: nextCount,
      };
      sessionRef.current = nextSession;
      setSession(nextSession);
      persistLocal(nextSession);

      if (nextCount >= MAX_VIOLATIONS) {
        void finalizeQuiz(
          `Ujian otomatis dikirim karena mencapai batas ${MAX_VIOLATIONS}× pelanggaran (${reason}).`
        );
      } else {
        setWarningModal({ count: nextCount, reason });
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        recordViolation("berpindah tab atau meminimalkan browser");
      }
    };

    const onWindowBlur = () => {
      recordViolation("membuka atau berpindah ke jendela/aplikasi lain");
    };

    const onFullscreenChange = () => {
      if (document.fullscreenElement) {
        wasFullscreenRef.current = true;
      } else if (wasFullscreenRef.current) {
        wasFullscreenRef.current = false;
        recordViolation("keluar dari mode layar penuh");
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onCopyCutPaste = (e: ClipboardEvent) => {
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (
        key === "f12" ||
        (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        (e.ctrlKey && ["u", "c", "v", "x"].includes(key))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("copy", onCopyCutPaste);
    document.addEventListener("cut", onCopyCutPaste);
    document.addEventListener("paste", onCopyCutPaste);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("copy", onCopyCutPaste);
      document.removeEventListener("cut", onCopyCutPaste);
      document.removeEventListener("paste", onCopyCutPaste);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [phase, persistLocal, finalizeQuiz]);

  const secondsLeft = session
    ? Math.max(0, Math.floor((session.endsAt - nowMs) / 1000))
    : 0;

  const isWarningTime = secondsLeft > 0 && secondsLeft <= 600; // < 10 menit
  const isCriticalTime = secondsLeft > 0 && secondsLeft <= 300; // < 5 menit

  const handleStartWithToken = async (e: FormEvent) => {
    e.preventDefault();
    setTokenError(null);

    if (!userId) {
      setTokenError("Silakan login terlebih dahulu sebelum mengerjakan ujian.");
      return;
    }

    if (completedPackages[selectedPkgId]) {
      setTokenError("Kamu sudah menyelesaikan paket ini (maksimal 1 percobaan per akun/paket).");
      return;
    }

    const cleanToken = tokenInput.trim();
    if (!cleanToken) {
      setTokenError("Masukkan token akses terlebih dahulu.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setTokenError(
        "Supabase belum terhubung. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY sudah dipasang."
      );
      return;
    }

    const { data: existingSubmitted } = await supabase
      .from("quiz_sessions")
      .select("id, score, total_questions")
      .eq("user_id", userId)
      .eq("package_id", selectedPkgId)
      .eq("status", "submitted")
      .limit(1);

    if (existingSubmitted && existingSubmitted.length > 0) {
      const row = existingSubmitted[0];
      setCompletedPackages((prev) => ({
        ...prev,
        [selectedPkgId]: {
          score: row.score ?? 0,
          totalQuestions: row.total_questions ?? 200,
        },
      }));
      setTokenError("Kamu sudah menyelesaikan paket ini (maksimal 1 percobaan per akun/paket).");
      return;
    }

    setVerifying(true);
    const { data: isValid, error } = await supabase.rpc("verify_quiz_token", {
      p_package_id: selectedPkgId,
      p_token: cleanToken,
    });
    setVerifying(false);

    if (error) {
      setTokenError(
        `Gagal memverifikasi token (${error.message}). Pastikan SQL terbaru di supabase/schema.sql sudah dijalankan.`
      );
      return;
    }

    if (!isValid) {
      setTokenError("Token salah, tidak aktif, atau sudah kedaluwarsa untuk paket ini.");
      return;
    }

    const pkg = QUIZ_PACKAGES.find((p) => p.id === selectedPkgId) ?? QUIZ_PACKAGES[0];
    const startedAt = Date.now();
    const durationSeconds = pkg.durationMinutes * 60;
    const endsAt = startedAt + durationSeconds * 1000;

    let sessionId: string | undefined;
    if (userId) {
      const { data: inserted, error: startInsertErr } = await supabase
        .from("quiz_sessions")
        .insert({
          user_id: userId,
          package_id: pkg.id,
          token_used: cleanToken.toUpperCase(),
          started_at: new Date(startedAt).toISOString(),
          ends_at: new Date(endsAt).toISOString(),
          duration_seconds: durationSeconds,
          answers: {},
          flagged_ids: [],
          current_index: 0,
          status: "in_progress",
          total_questions: pkg.totalQuestions,
        })
        .select("id")
        .single();
      if (startInsertErr) {
        setTokenError(
          `Gagal membuat sesi ujian di database (${startInsertErr.message}). Pastikan kamu sudah login dan coba lagi.`
        );
        return;
      }
      sessionId = inserted?.id;
    }

    const nextSession: ActiveSession = {
      sessionId,
      packageId: pkg.id,
      startedAt,
      endsAt,
      durationSeconds,
      answers: {},
      flagged: {},
      currentIndex: 0,
      violationCount: 0,
    };

    isFinalizingRef.current = false;
    setAutoSubmittedReason(null);
    setSubmitSyncMsg(null);
    setWarningModal(null);
    setSession(nextSession);
    sessionRef.current = nextSession;
    setSubmittedAtMs(null);
    setReviewFilter("all");
    setTokenInput("");
    persistLocal(nextSession);
    setNowMs(startedAt);
    setPhase("attempt");
    await enterFullscreen();
  };

  const currentQuestion = session
    ? packageQuestions[session.currentIndex]
    : undefined;

  const stats = useMemo(() => {
    const ans = session?.answers ?? {};
    const flg = session?.flagged ?? {};
    let answered = 0;
    let flaggedCount = 0;
    let correct = 0;
    let wrong = 0;

    for (const q of packageQuestions) {
      const chosen = ans[q.id];
      if (flg[q.id]) flaggedCount++;
      if (chosen) {
        answered++;
        if (chosen === q.correctKey) correct++;
        else wrong++;
      }
    }

    return {
      total: packageQuestions.length,
      answered,
      unanswered: packageQuestions.length - answered,
      flagged: flaggedCount,
      correct,
      wrong,
    };
  }, [session?.answers, session?.flagged, packageQuestions]);

  const filteredReviewQuestions = useMemo(() => {
    const ans = session?.answers ?? {};
    const flg = session?.flagged ?? {};
    return packageQuestions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const chosen = ans[q.id];
        if (reviewFilter === "correct") return chosen === q.correctKey;
        if (reviewFilter === "wrong") return Boolean(chosen) && chosen !== q.correctKey;
        if (reviewFilter === "unanswered") return !chosen;
        if (reviewFilter === "flagged") return Boolean(flg[q.id]);
        return true;
      });
  }, [packageQuestions, session?.answers, session?.flagged, reviewFilter]);

  if (!hydrated) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
        Memuat status ujian...
      </div>
    );
  }

  // ==================== 1. LANDING / MULAI KERJAKAN & TOKEN ====================
  if (phase === "landing") {
    const selectedPkg =
      QUIZ_PACKAGES.find((p) => p.id === selectedPkgId) ?? QUIZ_PACKAGES[0];
    const hasOngoing = session && nowMs > 0 && nowMs < session.endsAt;

    return (
      <div className="space-y-6">
        {hasOngoing && session && (
          <div className="flex flex-col gap-4 rounded-xl border-2 border-amber-300 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4" />
                Ada percobaan ujian yang masih berjalan
              </div>
              <p className="text-xs text-amber-800">
                Timer tetap berjalan di latar belakang dan tidak dapat di-reset. Sisa waktu:{" "}
                <strong className="font-mono">{formatClock(secondsLeft)}</strong> • Terjawab:{" "}
                <strong>{Object.keys(session.answers).length}</strong> soal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPhase("attempt");
                void enterFullscreen();
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              <Play className="h-4 w-4" />
              Lanjutkan Percobaan
            </button>
          </div>
        )}

        {/* Pilihan Paket Soal */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {QUIZ_PACKAGES.map((pkg) => {
            const isSelected = selectedPkgId === pkg.id;
            const doneInfo = completedPackages[pkg.id];
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => {
                  setSelectedPkgId(pkg.id);
                  setTokenError(null);
                }}
                className={`rounded-xl border-2 bg-white p-5 text-left transition ${
                  isSelected
                    ? "border-emerald-600 ring-2 ring-emerald-100"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {pkg.subtitle}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">{pkg.title}</h2>
                  </div>
                  {doneInfo ? (
                    <span className="shrink-0 rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                      Selesai ({doneInfo.score}/{doneInfo.totalQuestions})
                    </span>
                  ) : (
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isSelected ? "Dipilih" : "Pilih"}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pkg.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-700">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    {pkg.totalQuestions} Soal
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1">
                    <Clock className="h-3.5 w-3.5 text-sky-600" />
                    {pkg.durationMinutes} Menit
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1">
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                    Wajib Token
                  </span>
                </div>
                {pkg.note && (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                    Catatan: {pkg.note}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Panel Pre-Exam Moodle + Input Token */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">
              Mulai Percobaan: {selectedPkg.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Baca ketentuan ujian lalu masukkan token akses untuk mulai mengerjakan.
            </p>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-3 text-sm text-slate-700">
              <div className="grid grid-cols-[150px_1fr] gap-2 border-b border-slate-100 pb-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-900">Jumlah soal</span>
                <span>{selectedPkg.totalQuestions} soal pilihan ganda (A–E)</span>
              </div>
              <div className="grid grid-cols-[150px_1fr] gap-2 border-b border-slate-100 pb-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-900">Batas waktu</span>
                <span>
                  {selectedPkg.durationMinutes} menit (
                  {Math.floor(selectedPkg.durationMinutes / 60)} jam
                  {selectedPkg.durationMinutes % 60 > 0
                    ? ` ${selectedPkg.durationMinutes % 60} menit`
                    : ""}
                  )
                </span>
              </div>
              <div className="grid grid-cols-[150px_1fr] gap-2 border-b border-slate-100 pb-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-900">Aturan timer</span>
                <span>
                  Timer terkunci sejak tombol <strong>Mulai Kerjakan</strong> ditekan dan{" "}
                  <strong>tidak bisa di-reset</strong> meski halaman di-refresh atau tab ditutup.
                </span>
              </div>
              <div className="grid grid-cols-[150px_1fr] gap-2 border-b border-slate-100 pb-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-900">Penyimpanan</span>
                <span>
                  Jawaban dan tanda ragu-ragu tersimpan otomatis. Nilai & pembahasan tampil setelah
                  dikirim atau waktu habis.
                </span>
              </div>
              <div className="grid grid-cols-[150px_1fr] gap-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-900">Pengawasan layar</span>
                <span>
                  Dilarang berpindah tab, membuka jendela/aplikasi lain, atau keluar dari mode layar
                  penuh. Batas maksimal <strong>{MAX_VIOLATIONS}× pelanggaran</strong> (ujian
                  otomatis dikirim pada pelanggaran ke-{MAX_VIOLATIONS}).
                </span>
              </div>
            </div>

            {!userId ? (
              <div className="flex flex-col justify-between space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                    <LogIn className="h-4 w-4" />
                    Login Diperlukan
                  </div>
                  <p className="text-xs leading-relaxed text-amber-800">
                    Soal ujian hanya dapat dikerjakan setelah kamu masuk dengan akun email.
                    Setiap akun mendapat <strong>1 kali percobaan</strong> untuk masing-masing paket soal.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <LogIn className="h-4 w-4" />
                  Login untuk Mengerjakan
                </Link>
              </div>
            ) : completedPackages[selectedPkg.id] ? (
              <div className="flex flex-col justify-between space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Paket Sudah Dikerjakan
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Akun kamu sudah menyelesaikan{" "}
                    <strong>{selectedPkg.title}</strong> dengan skor{" "}
                    <strong>
                      {completedPackages[selectedPkg.id].score} /{" "}
                      {completedPackages[selectedPkg.id].totalQuestions}
                    </strong>
                    . Batas pengerjaan adalah 1 percobaan per akun untuk setiap paket.
                  </p>
                </div>
              </div>
            ) : (
            <form
              onSubmit={handleStartWithToken}
              className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <KeyRound className="h-4 w-4 text-emerald-600" />
                Verifikasi Token Ujian
              </div>

              {!supabaseReady && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  Supabase belum terhubung. Verifikasi token membutuhkan koneksi Supabase.
                </div>
              )}

              <div>
                <label
                  htmlFor="quiz-token"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Token untuk {selectedPkg.title.split("—")[0].trim()}
                </label>
                <input
                  id="quiz-token"
                  type="text"
                  autoComplete="off"
                  placeholder="Contoh: APOTEKER-P1"
                  value={tokenInput}
                  onChange={(e) => {
                    setTokenInput(e.target.value.toUpperCase());
                    setTokenError(null);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm font-semibold uppercase tracking-wider text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {tokenError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{tokenError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={verifying || Boolean(hasOngoing)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                {verifying ? "Memverifikasi Token..." : "Mulai Kerjakan"}
              </button>

              {hasOngoing && (
                <p className="text-center text-[11px] text-amber-800">
                  Selesaikan percobaan yang masih aktif terlebih dahulu sebelum memulai paket baru.
                </p>
              )}
            </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== 2. ATTEMPT (UI/UX ALA MOODLE) ====================
  if (phase === "attempt" && session && currentQuestion) {
    const selectedKey = session.answers[currentQuestion.id];
    const isFlagged = Boolean(session.flagged[currentQuestion.id]);

    const violationCount = session.violationCount ?? 0;

    return (
      <div className="select-none space-y-4">
        {/* Top CBT Status & Locked Timer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {activePackage.title}
            </p>
            <p className="text-xs text-slate-500">
              {moduleMap[currentQuestion.moduleId] ?? "Umum"} • {saveLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold ${
                violationCount === 0
                  ? "border-slate-200 bg-slate-50 text-slate-600"
                  : "border-amber-300 bg-amber-50 text-amber-800"
              }`}
              title="Batas pindah tab / jendela lain / keluar layar penuh"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>
                Pelanggaran {violationCount}/{MAX_VIOLATIONS}
              </span>
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-sm font-bold ${
                isCriticalTime
                  ? "animate-pulse border-rose-400 bg-rose-50 text-rose-700"
                  : isWarningTime
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-slate-300 bg-slate-50 text-slate-900"
              }`}
              title="Timer terkunci dan tidak dapat di-reset"
            >
              <Clock className="h-4 w-4" />
              <span>Sisa waktu {formatClock(secondsLeft)}</span>
            </div>
          </div>
        </div>

        {/* Classic Moodle 2-Column Layout */}
        <div className="grid gap-5 lg:grid-cols-[1fr_296px]">
          {/* Main Question Area */}
          <div className="space-y-4">
            <div className="grid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:grid-cols-[176px_1fr]">
              {/* Moodle Left Info Column */}
              <div className="flex flex-row items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 p-4 md:flex-col md:items-start md:justify-start md:border-b-0 md:border-r">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Soal{" "}
                    <span className="text-lg">{session.currentIndex + 1}</span>
                  </h2>
                  <p
                    className={`mt-1 text-xs font-medium ${
                      selectedKey ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {selectedKey ? "Jawaban disimpan" : "Belum dijawab"}
                  </p>
                  <p className="mt-0.5 hidden text-[11px] text-slate-500 md:block">
                    Poin maks 1,00
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateSession((prev) => ({
                      ...prev,
                      flagged: {
                        ...prev.flagged,
                        [currentQuestion.id]: !prev.flagged[currentQuestion.id],
                      },
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition md:mt-4 md:w-full ${
                    isFlagged
                      ? "border-rose-300 bg-rose-50 text-rose-700"
                      : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Flag
                    className={`h-3.5 w-3.5 ${isFlagged ? "fill-rose-600 text-rose-600" : ""}`}
                  />
                  {isFlagged ? "Hapus tanda" : "Tandai soal"}
                </button>
              </div>

              {/* Moodle Question Content Box */}
              <div className="space-y-5 bg-[#f4f8fb] p-5 sm:p-6">
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-900">
                  {currentQuestion.stem}
                </p>

                {currentQuestion.imageUrl && (
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentQuestion.imageUrl}
                      alt={`Gambar soal ${session.currentIndex + 1}`}
                      onClick={() => setZoomImage(currentQuestion.imageUrl ?? null)}
                      className="mx-auto max-h-80 w-auto cursor-zoom-in rounded object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setZoomImage(currentQuestion.imageUrl ?? null)}
                      className="mx-auto mt-2 flex items-center gap-1 text-[11px] font-medium text-sky-700 hover:underline"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                      Perbesar gambar
                    </button>
                  </div>
                )}

                {/* Answer Options (Click -> HIJAU) */}
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = selectedKey === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          updateSession((prev) => ({
                            ...prev,
                            answers: {
                              ...prev.answers,
                              [currentQuestion.id]: opt.key,
                            },
                          }))
                        }
                        className={`flex w-full items-start gap-3 rounded-lg border-2 px-4 py-3 text-left text-sm transition ${
                          isSelected
                            ? "border-emerald-600 bg-emerald-100 font-medium text-emerald-950 shadow-sm"
                            : "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/50"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                            isSelected
                              ? "border-emerald-700 bg-emerald-600 text-white"
                              : "border-slate-300 bg-white text-slate-700"
                          }`}
                        >
                          {opt.key}
                        </span>
                        <span className="flex-1 leading-relaxed">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Clear my choice (Moodle feature) */}
                {selectedKey && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        updateSession((prev) => {
                          const nextAnswers = { ...prev.answers };
                          delete nextAnswers[currentQuestion.id];
                          return { ...prev, answers: nextAnswers };
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 hover:underline"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      Hapus pilihan saya
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Prev / Next Moodle Navigation Bar */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={() =>
                  updateSession((prev) => ({
                    ...prev,
                    currentIndex: Math.max(0, prev.currentIndex - 1),
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Halaman sebelumnya
              </button>

              {session.currentIndex < packageQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    updateSession((prev) => ({
                      ...prev,
                      currentIndex: Math.min(
                        packageQuestions.length - 1,
                        prev.currentIndex + 1
                      ),
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800"
                >
                  Halaman berikutnya
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPhase("summary")}
                  className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Selesaikan percobaan...
                </button>
              )}
            </div>
          </div>

          {/* Right Sticky Moodle Quiz Navigation Panel */}
          <aside className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-20">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-bold text-slate-900">Navigasi kuis</h3>
              <span className="text-xs font-semibold text-emerald-700">
                {stats.answered}/{stats.total}
              </span>
            </div>

            <div className="max-h-[380px] overflow-y-auto pr-1">
              <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 lg:grid-cols-5">
                {packageQuestions.map((q, idx) => {
                  const isCurrent = idx === session.currentIndex;
                  const isAns = Boolean(session.answers[q.id]);
                  const isFlg = Boolean(session.flagged[q.id]);

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() =>
                        updateSession((prev) => ({ ...prev, currentIndex: idx }))
                      }
                      className={`relative flex h-9 items-center justify-center overflow-hidden rounded border text-xs font-bold transition ${
                        isAns
                          ? "border-emerald-600 bg-emerald-500 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      } ${isCurrent ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                    >
                      {idx + 1}
                      {isFlg && (
                        <span
                          aria-label="Ditandai"
                          className="absolute right-0 top-0 h-0 w-0 border-l-[10px] border-t-[10px] border-l-transparent border-t-rose-600"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Legend */}
            <div className="grid grid-cols-3 gap-1 border-t border-slate-100 pt-3 text-[10px] text-slate-600">
              <div className="flex items-center gap-1">
                <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                Terjawab ({stats.answered})
              </div>
              <div className="flex items-center gap-1">
                <span className="h-3 w-3 rounded-sm border border-slate-300 bg-white" />
                Kosong ({stats.unanswered})
              </div>
              <div className="flex items-center gap-1">
                <span className="h-3 w-3 rounded-sm bg-rose-600" />
                Ragu ({stats.flagged})
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPhase("summary")}
              className="w-full rounded-lg border border-slate-300 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Selesaikan percobaan...
            </button>
          </aside>
        </div>

        {/* Image Lightbox */}
        {zoomImage && (
          <div
            onClick={() => setZoomImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-4xl overflow-auto rounded-xl bg-white p-4 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="absolute right-3 top-3 rounded-full bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={zoomImage}
                alt="Perbesaran gambar soal"
                className="max-h-[82vh] w-auto object-contain"
              />
            </div>
          </div>
        )}

        {/* Modal Peringatan Pelanggaran */}
        {warningModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
            <div className="w-full max-w-md space-y-4 rounded-xl border-2 border-amber-400 bg-white p-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Peringatan Pelanggaran ({warningModal.count}/{MAX_VIOLATIONS})
                  </h3>
                  <p className="text-xs font-medium text-amber-700">
                    Sisa kesempatan sebelum ujian otomatis dikirim:{" "}
                    {MAX_VIOLATIONS - warningModal.count}×
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                Sistem mendeteksi kamu <strong>{warningModal.reason}</strong> saat ujian
                berlangsung. Jika mencapai <strong>{MAX_VIOLATIONS}× pelanggaran</strong>, ujian
                akan langsung dikirim secara otomatis.
              </p>
              <button
                type="button"
                onClick={() => {
                  setWarningModal(null);
                  void enterFullscreen();
                }}
                className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Kembali ke Ujian (Layar Penuh)
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== 3. SUMMARY OF ATTEMPT (ALA MOODLE) ====================
  if (phase === "summary" && session) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Ringkasan Percobaan</h2>
            <p className="text-xs text-slate-600">{activePackage.title}</p>
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-sm font-bold ${
              isCriticalTime
                ? "border-rose-400 bg-rose-50 text-rose-700"
                : "border-slate-300 bg-slate-50 text-slate-900"
            }`}
          >
            <Clock className="h-4 w-4" />
            Sisa waktu {formatClock(secondsLeft)}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <p className="text-2xl font-bold text-emerald-700">{stats.answered}</p>
            <p className="text-xs font-medium text-emerald-900">Jawaban disimpan</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
            <p className="text-2xl font-bold text-slate-800">{stats.unanswered}</p>
            <p className="text-xs font-medium text-slate-600">Belum dijawab</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-2xl font-bold text-rose-700">{stats.flagged}</p>
            <p className="text-xs font-medium text-rose-900">Ditandai ragu</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="max-h-[420px] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Soal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {packageQuestions.map((q, idx) => {
                  const chosen = session.answers[q.id];
                  const flg = Boolean(session.flagged[q.id]);
                  return (
                    <tr
                      key={q.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-4 py-2.5 font-semibold text-slate-900">
                        <span className="inline-flex items-center gap-1.5">
                          Soal {idx + 1}
                          {flg && <Flag className="h-3.5 w-3.5 fill-rose-600 text-rose-600" />}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        {chosen ? (
                          <span className="font-semibold text-emerald-700">
                            Jawaban disimpan ({chosen})
                          </span>
                        ) : (
                          <span className="text-slate-500">Belum dijawab</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            updateSession((prev) => ({ ...prev, currentIndex: idx }));
                            setPhase("attempt");
                          }}
                          className="text-xs font-semibold text-sky-700 hover:underline"
                        >
                          Buka soal
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => setPhase("attempt")}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Kembali ke percobaan
          </button>
          <button
            type="button"
            onClick={() => setShowConfirmSubmit(true)}
            className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Kirim semua dan selesai
          </button>
        </div>

        {/* Confirm Modal (Moodle-style) */}
        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-slate-900">Konfirmasi Pengiriman</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Setelah dikirim, kamu <strong>tidak dapat mengubah jawaban</strong> untuk percobaan
                ini.
                {stats.unanswered > 0 && (
                  <>
                    {" "}
                    Masih ada <strong>{stats.unanswered} soal</strong> yang belum dijawab.
                  </>
                )}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmSubmit(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void finalizeQuiz()}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Ya, kirim semua dan selesai
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Peringatan Pelanggaran */}
        {warningModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
            <div className="w-full max-w-md space-y-4 rounded-xl border-2 border-amber-400 bg-white p-6 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Peringatan Pelanggaran ({warningModal.count}/{MAX_VIOLATIONS})
                  </h3>
                  <p className="text-xs font-medium text-amber-700">
                    Sisa kesempatan sebelum ujian otomatis dikirim:{" "}
                    {MAX_VIOLATIONS - warningModal.count}×
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">
                Sistem mendeteksi kamu <strong>{warningModal.reason}</strong> saat ujian
                berlangsung. Jika mencapai <strong>{MAX_VIOLATIONS}× pelanggaran</strong>, ujian
                akan langsung dikirim secara otomatis.
              </p>
              <button
                type="button"
                onClick={() => {
                  setWarningModal(null);
                  void enterFullscreen();
                }}
                className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Kembali ke Ujian (Layar Penuh)
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== 4. REVIEW & PEMBAHASAN ====================
  if (phase === "review" && session) {
    const finalScorePct =
      stats.total > 0 ? Math.round((stats.correct / stats.total) * 1000) / 10 : 0;
    const elapsedSec = Math.min(
      session.durationSeconds,
      Math.max(1, Math.floor(((submittedAtMs ?? nowMs) - session.startedAt) / 1000))
    );

    return (
      <div className="space-y-6">
        {autoSubmittedReason && (
          <div className="flex items-start gap-3 rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-sm text-rose-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-bold">Ujian Dikirim Otomatis Karena Pelanggaran</p>
              <p className="mt-0.5 text-xs leading-relaxed text-rose-800">
                {autoSubmittedReason}
              </p>
            </div>
          </div>
        )}

        {submitSyncMsg && (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs ${
              submitSyncMsg.type === "saved"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              {submitSyncMsg.type === "saved" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span>{submitSyncMsg.text}</span>
            </div>
            {submitSyncMsg.type === "saved" && (
              <Link
                href="/ranking"
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white transition hover:bg-emerald-700"
              >
                Lihat Ranking
              </Link>
            )}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
            <h2 className="text-lg font-bold text-slate-900">
              Hasil & Pembahasan — {activePackage.title}
            </h2>
          </div>
          <div className="grid gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Status</p>
              <p className="mt-1 text-sm font-bold text-emerald-700">Selesai</p>
            </div>
            <div className="bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Nilai Akhir</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {finalScorePct} / 100
              </p>
            </div>
            <div className="bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Rincian Jawaban</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                <span className="text-emerald-700">{stats.correct} benar</span> •{" "}
                <span className="text-rose-700">{stats.wrong} salah</span> •{" "}
                <span className="text-slate-500">{stats.unanswered} kosong</span>
              </p>
            </div>
            <div className="bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Waktu Pengerjaan</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatDurationReadable(elapsedSec)}
              </p>
            </div>
          </div>
        </div>

        {/* Filter Review */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Semua (${stats.total})` },
                { id: "correct", label: `Benar (${stats.correct})` },
                { id: "wrong", label: `Salah (${stats.wrong})` },
                { id: "unanswered", label: `Kosong (${stats.unanswered})` },
                { id: "flagged", label: `Ditandai (${stats.flagged})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  reviewFilter === tab.id
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setSession(null);
              setSubmittedAtMs(null);
              setPhase("landing");
            }}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            Kembali ke Daftar Paket
          </button>
        </div>

        {/* Daftar Pembahasan */}
        <div className="space-y-4">
          {filteredReviewQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Tidak ada soal pada kategori filter ini.
            </div>
          ) : (
            filteredReviewQuestions.map(({ q, idx }) => {
              const chosen = session.answers[q.id];
              const isCorrect = chosen === q.correctKey;
              return (
                <article
                  key={q.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        Soal {idx + 1}
                      </span>
                      <span className="text-xs text-slate-500">
                        • {moduleMap[q.moduleId] ?? "Umum"}
                      </span>
                    </div>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Benar
                      </span>
                    ) : chosen ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        <XCircle className="h-3.5 w-3.5" />
                        Salah (Jawaban: {chosen})
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        Tidak dijawab
                      </span>
                    )}
                  </div>

                  <div className="space-y-4 p-5">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-900">
                      {q.stem}
                    </p>

                    {q.imageUrl && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={q.imageUrl}
                          alt={`Gambar soal ${idx + 1}`}
                          className="mx-auto max-h-64 w-auto object-contain bg-white"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      {q.options.map((opt) => {
                        const isOptCorrect = opt.key === q.correctKey;
                        const isOptChosen = opt.key === chosen;
                        let cls = "border-slate-200 bg-white text-slate-700";
                        if (isOptCorrect) {
                          cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-medium";
                        } else if (isOptChosen && !isOptCorrect) {
                          cls = "border-rose-400 bg-rose-50 text-rose-950";
                        }

                        return (
                          <div
                            key={opt.key}
                            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm ${cls}`}
                          >
                            <span className="font-bold">{opt.key}.</span>
                            <span className="flex-1">{opt.text}</span>
                            {isOptCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {isOptChosen && !isOptCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-lg border border-sky-200 bg-sky-50 p-3.5 text-xs leading-relaxed text-sky-950 sm:text-sm">
                      <p className="font-semibold">Pembahasan (Kunci: {q.correctKey})</p>
                      <p className="mt-1">{q.explanation}</p>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return null;
}
