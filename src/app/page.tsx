import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, Layers, LogIn } from "lucide-react";
import { FLASHCARDS, MATERIALS, MODULES, QUESTIONS } from "@/lib/sample-data";

export default function HomePage() {
  const cards = [
    {
      href: "/materi",
      title: "Materi Terstruktur",
      desc: "Baca ringkasan, poin kunci, dan catatan per modul lengkap dengan pencarian & bookmark.",
      count: `${MATERIALS.length} topik`,
      icon: BookOpen,
      accent: "text-sky-700 bg-sky-50",
    },
    {
      href: "/flashcard",
      title: "Flashcard Interaktif",
      desc: "Kartu bolak-balik 3D untuk hafalan cepat dengan penanda status Perlu Ulang / Sudah Hafal.",
      count: `${FLASHCARDS.length} kartu`,
      icon: Layers,
      accent: "text-amber-700 bg-amber-50",
    },
    {
      href: "/kuis",
      title: "Ujian CBT",
      desc: "3 paket ujian (Paket 1 & 2: 200 soal, Paket 3 CDOB: 60 soal) dengan token akses, timer terkunci, navigasi soal, dan pembahasan.",
      count: `${QUESTIONS.length} soal`,
      icon: ClipboardCheck,
      accent: "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Modul Ujian Profesi Apoteker
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Platform belajar terpadu untuk persiapan ujian komprehensif dan UKOMNAS profesi apoteker.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
            Total Modul: <span className="font-semibold text-slate-900">{MODULES.length}</span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
            Topik Materi: <span className="font-semibold text-slate-900">{MATERIALS.length}</span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
            Flashcard: <span className="font-semibold text-slate-900">{FLASHCARDS.length}</span>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2">
            Bank Soal: <span className="font-semibold text-slate-900">{QUESTIONS.length}</span>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {cards.map(({ href, title, desc, count, icon: Icon, accent }) => (
          <Link
            key={href}
            href={href}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
          >
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
              {desc}
            </p>
            <div className="mt-5 flex items-center justify-between text-sm font-semibold text-emerald-700">
              <span>{count}</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Akses Ujian CBT Memerlukan Login
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Masuk dengan akun email kamu untuk mengerjakan ujian (1 percobaan per akun untuk setiap paket soal) dan menyimpan progres belajar.
            </p>
          </div>
        </div>
        <Link
          href="/login"
          className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Login
        </Link>
      </section>
    </div>
  );
}
