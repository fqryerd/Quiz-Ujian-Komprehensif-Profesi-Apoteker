import type { QuizQuestion } from "./types";

export interface QuizPackageMeta {
  id: "paket-1" | "paket-2" | "paket-3";
  title: string;
  subtitle: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  note?: string;
}

export const QUIZ_PACKAGES: QuizPackageMeta[] = [
  {
    id: "paket-1",
    title: "Paket 1 — Try Out Komprehensif",
    subtitle: "200 Soal • Tuntas CBT",
    description:
      "Simulasi penuh 200 soal dari bank soal Tuntas CBT mencakup farmakoterapi klinis, kalkulasi resep, manajemen, regulasi, dan industri/QC.",
    durationMinutes: 200,
    totalQuestions: 200,
  },
  {
    id: "paket-2",
    title: "Paket 2 — Try Out UKAI & Pelengkap",
    subtitle: "200 Soal • Resep UKAI Batch 8 + Bank Tambahan",
    description:
      "Berisi 100 soal unik dari TO 2 Resep UKAI September 2024 Batch 8 dilengkapi 100 soal dari bank soal Tuntas CBT agar total genap 200 soal.",
    durationMinutes: 200,
    totalQuestions: 200,
    note: "100 soal pelengkap pada Paket 2 siap diganti ketika materi PDF tambahan diunggah.",
  },
  {
    id: "paket-3",
    title: "Paket 3 — Standar CDOB 2025",
    subtitle: "60 Soal • PerBPOM No. 20 Tahun 2025",
    description:
      "Mencakup 9 materi CDOB: Manajemen Mutu, Organisasi & Personalia, Bangunan & Peralatan, Dokumentasi, Keluhan & Alih Daya, Transportasi, Bahan Obat, Operasional, Inspeksi Diri & CAPA, Produk Rantai Dingin (CCP), serta NPP/OOT.",
    durationMinutes: 60,
    totalQuestions: 60,
  },
];

export function getQuestionsForPackage(
  allQuestions: QuizQuestion[],
  packageId: QuizPackageMeta["id"]
): QuizQuestion[] {
  const tuntas = allQuestions.filter((q) => q.id.startsWith("tuntas-"));
  const resep = allQuestions.filter((q) => q.id.startsWith("resep-"));
  const cdob = allQuestions.filter((q) => q.id.startsWith("cdob-"));

  if (packageId === "paket-1") {
    return tuntas.slice(0, 200);
  }

  if (packageId === "paket-3") {
    return cdob.slice(0, 60);
  }

  // Paket 2: 100 soal unik Resep UKAI Batch 8 + 100 soal pelengkap Tuntas CBT
  const needed = Math.max(0, 200 - resep.length);
  const supplement = tuntas.slice(0, needed);
  return [...resep, ...supplement].slice(0, 200);
}
