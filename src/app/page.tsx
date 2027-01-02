import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, Database, Layers } from "lucide-react";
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
      title: "Kuis Ala Moodle",
      desc: "Dilengkapi timer, panel navigasi nomor soal, tandai ragu-ragu, skor, dan pembahasan.",
      count: `${QUESTIONS.length} soal`,
      icon: ClipboardCheck,
      accent: "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Kerangka Proyek Siap Diisi
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Modul Ujian Profesi Apoteker
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Struktur aplikasi Next.js + Tailwind CSS + Supabase sudah siap digunakan.
          Saat kamu mengirim materi, konten akan langsung dimasukkan ke bagian{" "}
          <strong>Materi</strong>, <strong>Flashcard</strong>, dan{" "}
          <strong>Kuis Ala Moodle</strong>.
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Sinkronisasi Progres Supabase
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Skema tabel dan RLS tersedia di <code>supabase/schema.sql</code>. Isi{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di file <code>.env.local</code>{" "}
              ketika siap mengaktifkan sinkronisasi lintas perangkat.
            </p>
          </div>
        </div>
        <Link
          href="/login"
          className="shrink-0 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          Kelola Sinkronisasi
        </Link>
      </section>
    </div>
  );
}
