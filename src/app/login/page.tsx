"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  CheckCircle2,
  AlertCircle,
  LogOut,
  Mail,
  Lock,
  User,
  UserPlus,
  LogIn,
} from "lucide-react";

type AuthMode = "login" | "register";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(configured);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    let active = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        setUserEmail(data.user?.email ?? null);
        setCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setCheckingSession(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFeedback(null);
    setConfirmPassword("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setFeedback(null);

    const supabase = createClient();
    if (!supabase) {
      setFeedback({
        type: "error",
        text: "Supabase belum dikonfigurasi. Pastikan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY sudah dipasang.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFeedback({
        type: "error",
        text: "Format email tidak valid. Periksa kembali penulisan email kamu.",
      });
      return;
    }

    if (mode === "register") {
      const cleanName = fullName.trim();
      if (cleanName.length < 2) {
        setFeedback({
          type: "error",
          text: "Masukkan nama lengkap (minimal 2 karakter) untuk ditampilkan di papan peringkat.",
        });
        return;
      }
      if (password.length < 6) {
        setFeedback({
          type: "error",
          text: "Kata sandi minimal 6 karakter.",
        });
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({
          type: "error",
          text: "Konfirmasi kata sandi tidak cocok.",
        });
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              full_name: cleanName,
            },
          },
        });

        if (error) {
          setFeedback({
            type: "error",
            text: translateAuthError(error.message),
          });
          return;
        }

        // Supabase mengembalikan identities kosong jika email sudah terdaftar saat Confirm Email aktif
        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setFeedback({
            type: "error",
            text: "Email ini sudah terdaftar. Silakan pindah ke tab Masuk.",
          });
          return;
        }

        if (data.session?.user) {
          setUserEmail(data.session.user.email ?? cleanEmail);
          setFeedback({
            type: "success",
            text: "Akun berhasil dibuat dan kamu sudah masuk.",
          });
        } else {
          setFeedback({
            type: "success",
            text: "Akun berhasil dibuat! Cek inbox atau folder spam email kamu untuk verifikasi sebelum masuk.",
          });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal terhubung ke server.";
        setFeedback({
          type: "error",
          text: translateAuthError(msg),
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setFeedback({
          type: "error",
          text: translateAuthError(error.message),
        });
        return;
      }

      setUserEmail(data.user?.email ?? cleanEmail);
      setFeedback({
        type: "success",
        text: "Berhasil masuk! Progres belajarmu siap disinkronkan.",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal terhubung ke server.";
      setFeedback({
        type: "error",
        text: translateAuthError(msg),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUserEmail(null);
      setPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "success",
        text: "Kamu sudah keluar dari akun.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
        Memeriksa sesi login...
      </div>
    );
  }

  if (userEmail) {
    return (
      <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-emerald-100 p-2 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Sudah Masuk</h1>
            <p className="mt-1 text-sm text-slate-600">
              Terhubung sebagai{" "}
              <span className="font-semibold text-slate-900">{userEmail}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Link
            href="/materi"
            className="rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Materi
          </Link>
          <Link
            href="/flashcard"
            className="rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Flashcard
          </Link>
          <Link
            href="/kuis"
            className="rounded-lg bg-emerald-600 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Ujian CBT
          </Link>
        </div>

        {feedback && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {loading ? "Keluar..." : "Keluar"}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          {mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mode === "login"
            ? "Masuk dengan email untuk mengerjakan Ujian CBT dan menyimpan progres belajar."
            : "Daftar menggunakan email aktif untuk mulai mengerjakan Ujian CBT dan masuk papan peringkat."}
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => switchMode("login")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ${
            mode === "login"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <LogIn className="h-4 w-4" />
          Masuk
        </button>
        <button
          type="button"
          onClick={() => switchMode("register")}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ${
            mode === "register"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <UserPlus className="h-4 w-4" />
          Daftar
        </button>
      </div>

      {!configured && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          Status: <strong>Belum terhubung ke Supabase.</strong> Tambahkan{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> di environment
          variables Netlify atau file <code>.env.local</code>, lalu redeploy.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label
              htmlFor="full-name"
              className="block text-sm font-medium text-slate-700"
            >
              Nama Lengkap
            </label>
            <div className="relative mt-1">
              <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="full-name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                placeholder="Nama untuk papan peringkat"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-slate-700"
          >
            Kata Sandi
          </label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              placeholder={
                mode === "login" ? "Masukkan kata sandi" : "Minimal 6 karakter"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        {mode === "register" && (
          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium text-slate-700"
            >
              Konfirmasi Kata Sandi
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="confirm-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading
            ? "Memproses..."
            : mode === "login"
              ? "Masuk"
              : "Buat Akun Baru"}
        </button>
      </form>

      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <p className="text-center text-xs text-slate-600">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <button
              type="button"
              onClick={() => switchMode("register")}
              className="font-semibold text-emerald-700 hover:underline"
            >
              Buat akun baru
            </button>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-semibold text-emerald-700 hover:underline"
            >
              Masuk di sini
            </button>
          </>
        )}
      </p>
    </div>
  );
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi salah.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum diverifikasi. Cek inbox/spam email kamu, atau minta admin mengaktifkan akun di Supabase.";
  }
  if (lower.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan pindah ke tab Masuk.";
  }
  if (lower.includes("password should be at least")) {
    return "Kata sandi minimal 6 karakter.";
  }
  if (lower.includes("weak password") || lower.includes("known to be weak")) {
    return "Kata sandi terlalu lemah. Gunakan kombinasi huruf dan angka.";
  }
  if (
    lower.includes("rate limit") ||
    lower.includes("over_email_send_rate_limit")
  ) {
    return "Batas pengiriman email verifikasi Supabase tercapai (paket gratis hanya membatasi beberapa email per jam). Tunggu beberapa menit, atau admin dapat mematikan 'Confirm email' di Supabase → Authentication → Sign In / Providers → Email.";
  }
  if (lower.includes("only request this after")) {
    return "Terlalu cepat mencoba ulang. Tunggu sekitar 60 detik lalu coba lagi.";
  }
  if (
    lower.includes("signup_disabled") ||
    lower.includes("signups not allowed")
  ) {
    return "Pendaftaran akun baru sedang dinonaktifkan di Supabase.";
  }
  if (
    lower.includes("unable to validate email") ||
    lower.includes("invalid format") ||
    lower.includes("email address") && lower.includes("invalid")
  ) {
    return "Format email tidak valid. Pastikan penulisan email benar (mis. nama@gmail.com).";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "Tidak bisa terhubung ke server. Periksa koneksi internet kamu lalu coba lagi.";
  }
  return `Terjadi kendala: ${message}`;
}
