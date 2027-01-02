import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Modul Ujian Profesi Apoteker",
  description:
    "Platform belajar terpadu berisi materi, flashcard interaktif, dan simulasi kuis ala Moodle untuk persiapan ujian profesi apoteker.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col">
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white py-5 text-center text-sm text-slate-500">
          Modul Ujian Profesi Apoteker · Kerangka Proyek Siap Diisi Materi
        </footer>
      </body>
    </html>
  );
}
