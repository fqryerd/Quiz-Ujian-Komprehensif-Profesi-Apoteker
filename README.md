# Modul Ujian Profesi Apoteker

Platform belajar terpadu untuk persiapan ujian komprehensif & UKOMNAS profesi apoteker. Dibangun dengan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, dan integrasi **Supabase**.

## Fitur Utama
- **Beranda:** ringkasan jumlah modul, materi, flashcard, dan bank soal.
- **Materi Terstruktur (`/materi`):** 13 ringkasan materi lintas 7 modul dengan pencarian dan bookmark.
- **Flashcard Interaktif (`/flashcard`):** 49 kartu bolak-balik 3D dengan filter modul, status *Perlu Ulang* / *Sudah Hafal*, dan *progress bar*.
- **Simulasi Kuis Ala Moodle (`/kuis`):** **300 soal terverifikasi** (200 *Tuntas CBT* + 100 *Resep UKAI Batch 8*), lengkap dengan:
  - Timer hitung mundur
  - Panel navigasi nomor soal & status terjawab/ragu-ragu
  - Penanda ragu-ragu (*flag*)
  - Gambar pendukung (VVM vaksin, tabel volume terpindahkan, kromatogram KLT/HPLC, diagram salut tablet, reaksi hidrolisis, matriks ABC-VEN, dan foto *mottling*)
  - Skor & pembahasan setelah selesai
- **Sinkronisasi Supabase (`/login`):** skema tabel & RLS tersedia di `supabase/schema.sql`.

## Pembagian 7 Modul
1. Kardiovaskular & Dislipidemia (33 soal)
2. Penyakit Infeksi & Imunisasi (53 soal)
3. Saluran Cerna, Respirasi & Alergi (20 soal)
4. Endokrin, Saraf, Psikiatri & Khusus (38 soal)
5. Kalkulasi Farmasi, Resep & Farmakokinetika (17 soal)
6. Manajemen Farmasi, Regulasi & Farmakoekonomi (71 soal)
7. Industri Farmasi, Formulasi, CPOB & QC (68 soal)

## Menjalankan Lokal
```powershell
npm.cmd install
npm.cmd run dev
```

## Deploy di Netlify
1. Hubungkan repositori ini di dashboard **Netlify** (*Add new site → Import an existing project*).
2. Build command: `npm run build` (Netlify otomatis mendeteksi Next.js).
3. Opsional untuk sinkronisasi akun: tambahkan environment variable `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di **Site configuration → Environment variables**.
4. Jalankan `supabase/schema.sql` di Supabase SQL Editor bila ingin mengaktifkan penyimpanan progres lintas perangkat.
