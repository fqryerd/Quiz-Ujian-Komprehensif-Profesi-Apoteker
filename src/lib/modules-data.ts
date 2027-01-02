import type { ExamModule, FlashcardItem, MaterialItem } from "./types";

export const MODULES: ExamModule[] = [
  {
    id: "kardiovaskular",
    title: "Kardiovaskular & Dislipidemia",
    description:
      "Hipertensi, kehamilan, gagal jantung, angina/ACS, antitrombotik, aritmia, dan dislipidemia (PERKI, PNPK, Dipiro 12th ed).",
    sortOrder: 1,
  },
  {
    id: "infeksi",
    title: "Penyakit Infeksi & Imunisasi",
    description:
      "Antibiotik empiris (PMK 28/2021), TBC/OAT, HIV/ARV, malaria, tifoid, meningitis, HAP/VAP, MRSA, IMS, toksoplasmosis, dan vaksin.",
    sortOrder: 2,
  },
  {
    id: "cerna-nafas",
    title: "Saluran Cerna, Respirasi & Alergi",
    description:
      "Diare, konstipasi, GERD, ulkus peptikum, H. pylori, mual-muntah, asma (GINA 2024), PPOK (GOLD 2024), batuk, dan antihistamin.",
    sortOrder: 3,
  },
  {
    id: "endokrin-saraf",
    title: "Endokrin, Saraf, Psikiatri & Khusus",
    description:
      "DM tipe 1/2 & insulin (PERKENI), tiroid, epilepsi, skizofrenia, RA/OA, osteoporosis, BPH, anemia GGK, kulit, dan antidotum.",
    sortOrder: 4,
  },
  {
    id: "kalkulasi-resep",
    title: "Kalkulasi Farmasi, Resep & Farmakokinetika",
    description:
      "Perhitungan racikan, salinan resep (det/ne det), bahasa Latin (signa), BSA, formula Calvert, ClCr Cockcroft-Gault, t½, dan infus TPM.",
    sortOrder: 5,
  },
  {
    id: "manajemen-ekonomi",
    title: "Manajemen Farmasi, Regulasi & Farmakoekonomi",
    description:
      "PP 51/2009, PMK 72/2016, SP Narkotika/Psikotropika/OOT, pemusnahan obat, VVM & BUD vaksin, perencanaan (EOQ/ROP/VEN-ABC), keuangan, dan farmakoekonomi.",
    sortOrder: 6,
  },
  {
    id: "industri-qc",
    title: "Industri Farmasi, Formulasi, CPOB & QC",
    description:
      "Eksipien tablet, masalah pencetakan, uji mutu sediaan, disolusi terbanding, CPOB kelas ruang/tekanan, MACO, sampling pola n/p/r, KLT/HPLC/UV-Vis/AAS, dan marker herbal.",
    sortOrder: 7,
  },
];

export const MATERIALS: MaterialItem[] = [
  {
    id: "mat-kv-1",
    moduleId: "kardiovaskular",
    title: "Ringkasan Kardiovaskular: Hipertensi, Gagal Jantung & Angina/ACS",
    summary: "Pilihan lini pertama, kontraindikasi utama, dan terapi khusus kehamilan/CKD.",
    content: `• ACEi (Captopril, Lisinopril): anti-remodelling jantung pasca infark miokard & gagal jantung sistolik. Captopril diminum saat perut kosong (1 jam sebelum / 2 jam sesudah makan).
• Alternatif jika alergi ACEi pada proteinuria/CKD: ARB (Candesartan, Valsartan, Losartan).
• Hipertensi pada kehamilan: Metildopa, Labetalol, atau Nifedipin (ACEi/ARB dikontraindikasikan).
• Preeklamsia: TD >140/90 mmHg setelah usia kehamilan 20 minggu + proteinuria (>300 mg/24 jam).
• Diuretik pada CKD: GFR >30 mL/menit → Tiazid (HCT); GFR <30 mL/menit → Loop diuretik (Furosemide). Furosemide IV juga untuk edema paru akibat gagal jantung ventrikel kiri.
• Beta-blocker pada asma: pilih β1-selektif (Atenolol/Bisoprolol).
• Alfa-1 blocker (Prazosin, Terazosin, Doxazosin): risiko hipotensi ortostatik → dosis awal diminum malam sebelum tidur.
• Non-DHP CCB (Verapamil): dikontraindikasikan pada gagal jantung.
• Angina akut / ACS: Nitrat sublingual (ISDN/nitrogliserin) untuk relaksasi otot polos (kurangi preload & afterload). Antiplatelet lini pertama: Aspirin (alternatif alergi: Clopidogrel / P2Y12 inhibitor). Fibrinolitik STEMI: Alteplase.
• Bradikardi akut: Atropin.`,
    tags: ["PERKI", "hipertensi", "gagal-jantung", "ACS", "kehamilan"],
    sortOrder: 1,
  },
  {
    id: "mat-kv-2",
    moduleId: "kardiovaskular",
    title: "Dislipidemia & Antikoagulan/Antitrombotik",
    summary: "Target LDL, pemilihan statin/fibrat/ezetimibe/PCSK-9, dan monitoring koagulasi.",
    content: `• Target LDL (PERKI 2022): Risiko sangat tinggi <55 mg/dL; tinggi <70 mg/dL; sedang <100 mg/dL; rendah <116 mg/dL.
• Statin (Simvastatin): diminum malam hari (sintesis kolesterol dominan malam hari). Kategori X kehamilan → hentikan minimal 1–2 bulan sebelum hamil. Efek samping: mialgia / rhabdomiolisis (pantau CK >3× ULN).
• Ezetimibe: inhibitor NPC1L1 (hambat absorpsi kolesterol usus); lini ke-2 / kombinasi dengan statin jika LDL belum tercapai.
• PCSK-9 inhibitor: Alirocumab, Evolocumab, Bococizumab.
• Fibrat (Fenofibrat): pilihan bila TG >500 mg/dL (cegah pankreatitis). Fenofibrat lebih aman dibanding gemfibrozil bila dikombinasikan dengan statin.
• Dislipidemia pada ibu hamil: Omega 3 (aman menurunkan TG).
• Kolestiramin (BAS): risiko defisiensi vitamin larut lemak (A, D, E, K).
• Monitoring Antitrombotik: Warfarin → INR (hindari Vitamin K / Phytomenadion; KI ibu hamil/kategori X); Heparin → aPTT (antidot: Protamin); Fondaparinux (inhibitor faktor Xa tidak langsung) → PTT.
• Interaksi penting: Clopidogrel (prodrug CYP2C19) + Omeprazol → penurunan aktivasi & efektivitas Clopidogrel.`,
    tags: ["dislipidemia", "statin", "warfarin", "heparin", "INR", "aPTT"],
    sortOrder: 2,
  },
  {
    id: "mat-inf-1",
    moduleId: "infeksi",
    title: "TBC (OAT), HIV/ARV & Infeksi Parasit/Jamur",
    summary: "Efek samping khas OAT, profilaksis TB anak, substitusi ARV, dan terapi malaria/toksoplasmosis.",
    content: `• Efek Samping Khas OAT (PNPK TBC 2020):
  - Rifampisin → sekresi cairan tubuh berwarna merah (urin, air mata), inducer CYP kuat.
  - Isoniazid (INH) → neuritis perifer (cegah dengan Vit B6). Profilaksis anak balita serumah BTA+: INH 5–20 mg/kgBB/hari selama 6 bulan.
  - Pirazinamid → hiperurisemia / gout, hepatotoksik.
  - Etambutol → gangguan penglihatan (neuritis optik).
  - Streptomisin / Kanamisin / Amikasin (aminoglikosida) → ototoksik & nefrotoksik (KI kehamilan/kategori D).
• Hepatitis imbas OAT: hentikan sementara semua OAT hingga fungsi hati membaik.
• Waktu minum OAT: perut kosong (1 jam sebelum sarapan); bila mual bisa malam sebelum tidur.
• HIV/ARV (PNPK HIV 2019):
  - Nefrotoksik TDF (GFR <30 mL/min) → substitusi Zidovudin (AZT) atau Abacavir.
  - Anemia akibat AZT → substitusi TDF (dewasa).
  - Gangguan SSP akibat Efavirenz (EFV) → substitusi Nevirapin (NVP) atau Lopinavir.
  - Profilaksis Pascapajanan (PEP): TDF + 3TC (atau FTC) selama 28–30 hari.
  - Profilaksis bayi dari ibu HIV: pengganti ASI → AZT; tanpa pengganti ASI → AZT + NVP.
• Malaria falciparum: ACT + Primaquine. Profilaksis: Doksisiklin (1–2 hari sebelum, selama, 4 minggu sesudah).
• Toksoplasmosis ibu hamil <18 minggu (PCR negatif): Spiramisin (cegah transmisi maternal).
• Taeniasis: Praziquantel. Filariasis: DEC / Albendazol. Skabies: Permethrin 5% seluruh tubuh 8–12 jam, ulangi 7 hari kemudian.`,
    tags: ["TBC", "OAT", "HIV", "ARV", "malaria", "toksoplasmosis"],
    sortOrder: 1,
  },
  {
    id: "mat-inf-2",
    moduleId: "infeksi",
    title: "Antibiotik Empiris & Pilihan Khusus (PMK 28/2021)",
    summary: "Panduan ringkas CAP, HAP/VAP, ISK, meningitis, IMS, dan keamanan kehamilan/anak.",
    content: `• Meningitis bakterialis empiris: Sefalosporin generasi III (Seftriakson / Sefotaksim). Catatan neonatus: hindari Kloramfenikol (grey baby syndrome) & hati-hati interaksi Seftriakson + Kalsium/Ringer Laktat (endapan ginjal/paru).
• HAP tanpa risiko mortalitas tinggi: Levofloksasin IV 750 mg/24 jam (7–10 hari). VAP (Pseudomonas): Sefoperazon-sulbaktam / Levofloksasin / Amikasin.
• Pneumonia aspirasi: Ampisilin-sulbaktam / karbapenem / fluorokuinolon pernapasan.
• CAP rawat jalan: 1st Amoksisilin / Sefadroksil; 2nd Ko-Amoksiklav; 3rd Makrolida (Klaritromisin / Azitromisin).
• Bronkitis akut: 1st Amoksisilin / Amoksiklav / Kuinolon.
• ISK/Sistitis ibu hamil: Nitrofurantoin (hindari TM3 karena risiko hemolisis defisiensi G6PD).
• Tifoid ibu hamil: Amoksisilin (kategori B). Shigella: jembatan keledai SI-KO-CI (Kotrimoksazol, Ciprofloxacin), tapi pada ibu hamil pilih Azitromisin.
• Sifilis (Treponema pallidum): 1st Benzatin/Prokain Penisilin; 2nd Doksisiklin (KI hamil) / Eritromisin (aman hamil).
• Chlamydia: Doksisiklin / Eritromisin. Gonore mata bayi: Salep mata Eritromisin.
• MRSA: Vankomisin (alternatif: Linezolid, Klindamisin, Kotrimoksazol, Daptomisin).
• Otitis media (OM AA KASEF): Amoksisilin, Amoksiklav, Klindamisin, Sefuroksim/Seftriakson (alergi beta-laktam: Azitromisin).
• Kotrimoksazol: perbandingan SMX:TMP = 5:1 (hambat sintesis asam tetrahidrofolat).
• Kuinolon (Siprofloksasin) + susu/kalsium: jeda minimal 4 jam (cegah khelat).`,
    tags: ["PMK-28", "antibiotik", "CAP", "HAP", "VAP", "MRSA", "sifilis"],
    sortOrder: 2,
  },
  {
    id: "mat-cn-1",
    moduleId: "cerna-nafas",
    title: "Saluran Cerna: Diare, Konstipasi, GERD & H. pylori",
    summary: "Tatalaksana diare dewasa/anak, laksatif lansia/opioid, PPI, dan eradikasi H. pylori.",
    content: `• Diare akut dewasa tanpa tanda bahaya: rehidrasi Oralit + Loperamid (bila tidak berdarah/demam tinggi). Diare ringan akibat makanan: Attapulgit (adsorben).
• Diare anak <2 tahun: Loperamid dikontraindikasikan. Berikan Oralit + Zinc (dosis <6 bulan 10 mg, ≥6 bulan 20 mg selama 10 hari).
• Amubiasis (Entamoeba histolytica): Metronidazol.
• Konstipasi akibat opioid: laksatif stimulan (Bisakodil). Konstipasi lansia: laksatif osmotik (Laktulosa).
• Sirosis hati (cegah ensefalopati hepatik): Laktulosa.
• GERD lini pertama: PPI (Omeprazol/Lansoprazol). Ulkus duodenum pelindung mukosa: Sukralfat.
• Eradikasi H. pylori: 1st PPI + Klaritromisin + Amoksisilin (ganti Metronidazol bila alergi penisilin).
• Mual-muntah: Mabuk perjalanan → Dimenhidrinat (antihistamin gen-1); Pasca kemoterapi berat → Deksametason + Ondansetron.`,
    tags: ["diare", "GERD", "H-pylori", "konstipasi", "laktulosa"],
    sortOrder: 1,
  },
  {
    id: "mat-cn-2",
    moduleId: "cerna-nafas",
    title: "Respirasi: Asma (GINA 2024), PPOK (GOLD 2024), Batuk & Alergi",
    summary: "Terapi serangan akut vs kontroler asma, PPOK grup E, batuk, dan antihistamin non-sedasi.",
    content: `• Serangan asma akut (eksaserbasi berat): SABA (Salbutamol) inhalasi berulang + oksigen.
• Asma ringan / kontroler (GINA 2024): ICS-formoterol dosis rendah (Budesonid-formoterol). Pada kehamilan, ICS (Budesonid) tetap terapi kontroler utama.
• Konseling inhaler kortikosteroid: berkumur setelah pemakaian untuk mencegah kandidiasis orofaringeal.
• PPOK Grup E (≥2 eksaserbasi sedang atau ≥1 rawat inap/tahun): terapi awal LABA + LAMA (mis. Formoterol + Tiotropium). Eksaserbasi akut infeksi: makrolida (Azitromisin/Eritromisin).
• Batuk berdahak kental: mukolitik (Ambroksol). Batuk kering non-produktif: antitusif opioid (Kodein).
• Dekongestan oral (Pseudoefedrin): hati-hati/KI pada hipertensi.
• Antihistamin non-sedasi (supir/pekerja): Loratadin lebih tidak sedasi dibanding Cetirizin.`,
    tags: ["GINA-2024", "GOLD-2024", "asma", "PPOK", "batuk", "loratadin"],
    sortOrder: 2,
  },
  {
    id: "mat-es-1",
    moduleId: "endokrin-saraf",
    title: "Endokrin: Diabetes Melitus (PERKENI 2021) & Tiroid",
    summary: "Pemilihan OAD khusus komorbid/obesitas, terapi insulin basal vs prandial, dan tiroid kehamilan.",
    content: `• Lini pertama DM tipe 2: Metformin (tekan glukoneogenesis hati & tingkatkan sensitivitas insulin perifer).
• DM + GGK / albuminuria: tambahkan SGLT-2 inhibitor (Dapagliflozin, Empagliflozin). Alternatif: GLP-1 RA.
• DM + obesitas (butuh turun BB): GLP-1 RA (Liraglutide, Semaglutide) atau SGLT-2 inhibitor.
• Efek samping khas Acarbose (α-glukosidase inhibitor): flatulen, kembung, diare.
• Hiperglikemia akut (GDS >400 mg/dL) atau kontrol GD2PP (GDP sudah normal): insulin rapid-acting/prandial (Aspart, Lispro, Glulisine) sesaat sebelum makan.
• Insulin basal (Glargin, Detemir, Degludec): kontrol GDP, 1× sehari malam sebelum tidur.
• Pembagian IHT DM tipe 1: total = 0,5 IU/kgBB/hari; Basal = 40% IHT, Prandial = 60% IHT.
• Hipotiroid (TSH ↑, T4 ↓): Levotiroksin.
• Hipertiroid (TSH ↓, T4 ↑): Metimazol (umum & TM2–3 kehamilan); PTU (TM1 kehamilan). Gejala palpitasi/tremor: tambah Propranolol.`,
    tags: ["DM", "PERKENI", "insulin", "SGLT2i", "tiroid"],
    sortOrder: 1,
  },
  {
    id: "mat-es-2",
    moduleId: "endokrin-saraf",
    title: "Saraf, Psikiatri, Muskuloskeletal, Khusus & Antidotum",
    summary: "Epilepsi, skizofrenia, osteoporosis, RA/OA, BPH, anemia GGK, kulit, dan daftar antidotum.",
    content: `• Absence seizure: 1st Asam Valproat / Ethosuximide.
• Epilepsi kehamilan: paling teratogenik → Asam Valproat. Paling aman → Lamotrigin, Levetiracetam, Okskarbazepin.
• Epilepsi menyusui: aman → Fenitoin, Asam Valproat, Fenobarbital, Karbamazepin.
• Skizofrenia: Gen-1/Tipikal (blok D2, EPS tinggi, gejala positif: Haloperidol, Klorpromazin); Gen-2/Atipikal (antagonis 5-HT/D2, EPS rendah: Risperidon, Clozapin, Olanzapin, Quetiapin).
• Osteoporosis: 1st Alendronat/Risedronat (minum pagi 30 menit sebelum makan, tegak ≥30 menit cegah esofagitis). Penunjang: Kalsium + Vitamin D. Kalsitriol tingkatkan absorpsi Ca di usus. Kortikosteroid jangka panjang (Deksametason) memicu osteoporosis.
• RA tidak respons DMARD non-biologis (Metotreksat): pindah DMARD biologis TNF-α inhibitor (Infliksimab).
• Osteoarthritis + GERD: pilih Paracetamol (hindari NSAID non-selektif seperti Na Diklofenak).
• Hiperurisemia dengan Probenesid: risiko batu ginjal (minum air banyak).
• BPH + LUTS: Tamsulosin (α1-blocker selektif prostat); jika belum membaik dengan α1-blocker, tambah antimuskarinik (Tolterodin) atau 5α-reduktase inhibitor.
• Anemia GGK: normositik + ferritin cukup (≥100–200 µg/L) → Eritropoetin (ESA). Hiperfosfatemia GGK → Kalsium Karbonat (CaCO₃). Asidosis metabolik → NaHCO₃.
• Kulit/THT: Alopecia androgenetik → Minoksidil topikal; Luka bakar derajat 2 → Silver sulfadiazine; Jerawat ibu hamil → Benzoil peroksida; Serumen telinga → Fenolgliserin/H₂O₂ 3%/dokusa.
• Antidotum Wajib Hafal: Benzodiazepin → Flumazenil; Metotreksat → Kalsium folinat (Leucovorin); Paracetamol → Asetilsistein; Heparin → Protamin; Beta-blocker → Glukagon; Warfarin → Vitamin K; Antikolinergik → Fisostigmin; MgSO₄/hiperkalemia → Ca Glukonas.`,
    tags: ["epilepsi", "skizofrenia", "osteoporosis", "antidotum", "BPH"],
    sortOrder: 2,
  },
  {
    id: "mat-kr-1",
    moduleId: "kalkulasi-resep",
    title: "Rumus Wajib: Etika, Resep, BSA, Calvert, ClCr & Farmakokinetika",
    summary: "Kumpulan rumus cepat dan singkatan Latin yang sering keluar di ujian.",
    content: `• Etika profesi: Veracity (jujur), Confidentiality (rahasia pasien), Fairness (adil), Autonomy (hak/keputusan pasien), Fidelity (tepat janji).
• Singkatan resep: det (sudah diserahkan), ne det (belum diserahkan), gtt (tetes), ods (mata kanan & kiri), bdd (2× sehari), tdd (3× sehari), cth (5 mL), 1 mL = 20 tetes (makrodrip).
• Luas Permukaan Tubuh (BSA Mosteller): √[(BB kg × TB cm) / 3600].
• Dosis Carboplatin (Calvert): AUC × (GFR + 25).
• ClCr Cockcroft-Gault: [(140 − Umur) × BB] / (72 × SCr); untuk wanita × 0,85.
• Laju infus (TPM): (Volume mL × faktor tetes) / waktu (menit). Faktor tetes: dewasa/makro = 20, anak/mikro = 60.
• Bioavailabilitas relatif (F relatif): (AUC_A × Dosis_B) / (AUC_B × Dosis_A) × 100%.
• Bioavailabilitas absolut (BA absolut): (AUC_oral × Dosis_IV) / (AUC_IV × Dosis_oral) × 100%.`,
    tags: ["BSA", "Calvert", "Cockcroft-Gault", "TPM", "signa", "etika"],
    sortOrder: 1,
  },
  {
    id: "mat-me-1",
    moduleId: "manajemen-ekonomi",
    title: "Regulasi, SDM, Surat Pesanan, Vaksin (VVM/BUD) & Pemusnahan",
    summary: "PP 51/2009, PMK 72/2016, klasifikasi RS, SP Narkotika/OOT, dan cold chain vaksin.",
    content: `• Regulasi utama: PP 51/2009 (Pekerjaan Kefarmasian); PMK 72/2016 (RS); PMK 73/2016 (Apotek); PMK 74/2016 (Puskesmas); PMK 3/2015 (Narkotika, Psikotropika & Prekursor).
• Jumlah SDM: Industri Farmasi = 3 Apoteker; IOT/IEBA = 1 Apoteker; UKOT/UMOT = 1 TTK. RS Kelas B (220 bed) = minimal 8 Apoteker.
• Surat Pesanan (SP): 1 SP Narkotika hanya untuk 1 jenis obat narkotika (mis. Kodein & Fentanil masing-masing 1 SP terpisah). Psikotropika, Prekursor, dan OOT (mis. Amitriptilin, Klorpromazin) masing-masing SP terpisah.
• Penyimpanan Metadon: lemari narkotika.
• Sistem distribusi RS: IGD → Floorstock; Rawat inap 1 hari pemakaian → ODD (One Daily Dose).
• Obat Wajib Apotek (OWA): Metoklopramid maksimal 20 tablet.
• VVM Vaksin: gunakan bila warna persegi lebih terang dari lingkaran; buang bila sama atau lebih gelap.
• BUD vaksin setelah dibuka (2–8°C): BCG = 3 jam; Campak & MR = 6 jam; Polio = 2 minggu; IPV, DT, Td, DPT-HB-Hib = 4 minggu.
• Pemusnahan sediaan:
  - Inhaler/aerosol: semprotkan ke air (pakai masker), wadah kosong jangan dilubangi/dibakar, buang ke limbah B3.
  - Sirup: encerkan dengan air, campur limbah agar tidak disalahgunakan, alirkan ke IPAL.`,
    tags: ["regulasi", "SP", "VVM", "BUD", "pemusnahan", "OWA"],
    sortOrder: 1,
  },
  {
    id: "mat-me-2",
    moduleId: "manajemen-ekonomi",
    title: "Rumus Pengadaan, Keuangan Apotek & Farmakoekonomi",
    summary: "EOQ, ROP, Smin/Smax, VEN-ABC, HPP, ITOR, DSI, BEP, PBP, ROI, ROE, ROA, ACER, ICER, ICUR.",
    content: `• Metode Proxy Consumption: perencanaan untuk faskes baru tanpa data konsumsi sebelumnya.
• Pengurangan anggaran VEN-ABC: eliminasi prioritas pertama = NA → NB → NC, lalu EA → EB → EC.
• Stok Minimum & Maksimum:
  - SS = CA × LT (atau sesuai ketentuan).
  - Smin = (CA × LT) + SS (jika SS tidak diketahui → 2 × SS).
  - Smax = Smin + (PP × CA).
  - ROP = (CA × LT) + SS.
• EOQ = √[(2 × Kebutuhan × Biaya Pesan) / Biaya Simpan]. (Jika biaya simpan dalam %, kalikan harga beli per unit; jika dalam Rupiah, tidak perlu dikali harga beli).
• Keuangan Apotek:
  - HPP = Stok Awal + (Pembelian − Retur) − Stok Akhir. %HPP = (HPP / Penjualan) × 100%.
  - HJA = HNA × Indeks PPN × Indeks Margin (× Indeks PPh jika ada).
  - ITOR = HPP / Persediaan Rata-rata. DSI = (Persediaan Rata-rata / HPP) × 365.
  - BEP (unit) = FC / (P − VC/unit). BEP (Rp) = FC / [1 − (VC / Penjualan)].
  - PBP = Investasi / Laba Bersih (arus kas sama) atau n + [(a − b)/(c − b)].
  - ROI = (Laba Bersih / Total Investasi) × 100%. ROE = (Laba Bersih / Ekuitas) × 100%. ROA = (Laba Bersih / Total Aset) × 100%.
• Farmakoekonomi:
  - CMA (biaya terendah, efek sama); CEA (efek klinis berbeda, hitung ACER/ICER); CUA (skor QALY, hitung ICUR); CBA (biaya & manfaat dalam nilai uang).
  - ACER = Biaya / Efektivitas. ICER = (Cost B − Cost A) / (Efek B − Efek A). ICUR = (Cost B − Cost A) / (QALY B − QALY A).
• Epidemiologi: RR = [a/(a+b)] / [c/(c+d)]; OR = (a×d) / (b×c).`,
    tags: ["EOQ", "ROP", "HPP", "ITOR", "BEP", "PBP", "ICER", "ICUR"],
    sortOrder: 2,
  },
  {
    id: "mat-iq-1",
    moduleId: "industri-qc",
    title: "Formulasi Tablet, Masalah Pencetakan & CPOB Ruang Bersih",
    summary: "Fungsi eksipien, defect tablet, tahapan salut, ruang kelas A–E, tekanan udara, dan validasi pembersihan.",
    content: `• Eksipien tablet:
  - Pengikat (binder): PVP / Kollidon®30 (cegah capping/lamination).
  - Pengisi (filler): Laktosa, MCC/Avicel pH 101, Manitol.
  - Penghancur (disintegrant): SSG (Natrium Starch Glycolate), Ac-Di-Sol/Crosscarmellose, Crosspovidon, Amprotab.
  - Glidan (pengalir): Aerosil, Talk.
  - Lubrikan (pelicin anti-sticking/binding): Mg Stearat, Na Lauryl Sulfate.
• Metode granulasi aspirin (mudah hidrolisis, alir & kompresibilitas buruk): Granulasi Kering.
• Tahapan salut: Seal coating (cegah air masuk) → Sub coating (bulatkan tepi) → Smoothing → Coloring → Polishing → Printing.
• Masalah tablet: Capping (lapisan atas/bawah lepas), Laminating (belah ≥2 lapis), Mottling (warna tidak merata), Sticking/Picking (nempel di punch), Binding (nempel di die), Chipping (tepi rusak).
• CPOB kelas ruang: A (aseptis), B (latar A), C (larutan sterilisasi akhir), D (komponen disaring/steril), E (non-steril seperti sirup/tablet).
• Tekanan udara umum (koridor bersih): Primer (+++) > Ruang Antara (++) > Sekunder (+) > Luar (0).
• Registrasi BPOM: Mayor (ubah khasiat/keamanan/produsen), Minor/VaMi-B (ubah nama/besar kemasan), Notifikasi/VaMi-A (ubah label/logo).
• Limbah β-laktam: hidrolisis basa pH 10–12 (NaOH / Na₂CO₃) sebelum masuk IPAL.
• Sampling bahan baku (Pegawai Nagita Raffi): P = 0,4√n (identitas), N = 1 + √n (homogen terkualifikasi), R = 1,5√n (herbal/belum terkualifikasi).`,
    tags: ["eksipien", "granulasi", "CPOB", "registrasi", "sampling"],
    sortOrder: 1,
  },
  {
    id: "mat-iq-2",
    moduleId: "industri-qc",
    title: "Evaluasi Mutu Sediaan, Kimia Analisis & Senyawa Marker Herbal",
    summary: "Uji mutu tablet/salep/sirup, LOD vs MC, MACO, Cpk, KLT/HPLC, UV-Vis, AAS, dan marker herbal.",
    content: `• Kadar air granul: MC = [(W awal − W akhir) / W akhir] × 100%; LOD = [(W awal − W akhir) / W awal] × 100%.
• Sifat alir: %Kompresibilitas = [(ρtapped − ρbulk) / ρtapped] × 100%; Hausner Ratio = ρtapped / ρbulk = V awal / V akhir.
• Uji mutu tablet:
  - Friabilitas: syarat ≤1,0%.
  - Keseragaman ukuran: diameter ≤3× tebal tablet.
  - Keseragaman kandungan vs keragaman bobot: bila zat aktif <25 mg atau <25% bobot → Keseragaman Kandungan (NP ≤ L1 15%).
  - Waktu hancur: tahap 1 (6 tab hancur semua); jika 1–2 gagal → +12 tab (min. 16/18 hancur).
  - Disolusi: S1 lulus jika semua unit ≥ Q + 5%. Uji disolusi terbanding: pH 1,2 (HCl), pH 4,5 (asetat), pH 6,8 (fosfat).
  - Volume terpindahkan (10 sediaan): rata-rata ≥100% etiket dan tidak ada 1 pun <95% etiket.
  - Uji kebocoran salep mata: tahap 1 (10 tube, 0 bocor); tahap 2 (+20 tube, maks. 1 dari 30 bocor).
• Validasi & QC:
  - MACO = (1 / SF) × (MSD_X / MDD_Y) × 10⁶ mg/kg.
  - Cpk = min[(USL − x̄)/(3·SD), (x̄ − LSL)/(3·SD)].
  - %RSD = (SD / rata-rata) × 100%. LOQ = (10 × SD) / Slope.
  - Resolusi HPLC (Rs) = 2(tR2 − tR1) / (W1 + W2). Lempeng teoritis (N) = 16(tR / W)².
• Analisis instrumen: logam berat (Pb) → AAS; KLT/HPLC fase terbalik → fase diam non-polar (C18), fase gerak polar (yang paling polar elusi/tR tercepat).
• Senyawa marker herbal: Meniran (Filantin), Sambiloto (Andrografolid), Kunyit (Curcuminoid), Jahe (Zingiberin), Manggis (Mangostin), Seledri (Apigenin), Kumis Kucing (Sinensetin), Mengkudu (Scopoletin), Tapak Dara (Vinkristin).
• Isotonis NaCl: W = 0,9% × V − (gram ZA × E).`,
    tags: ["QC", "disolusi", "MACO", "HPLC", "AAS", "herbal"],
    sortOrder: 2,
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  { id: "fc-1", moduleId: "kardiovaskular", front: "Antihipertensi pilihan pada ibu hamil?", back: "Metildopa, Labetalol, atau Nifedipin (ACEi/ARB dikontraindikasikan).", hint: "PNPK Hipertensi 2021" },
  { id: "fc-2", moduleId: "kardiovaskular", front: "Kapan waktu minum Captopril yang tepat?", back: "Perut kosong: 1 jam sebelum atau 2 jam sesudah makan.", hint: "Maksimalkan absorpsi" },
  { id: "fc-3", moduleId: "kardiovaskular", front: "Obat antihipertensi golongan CCB yang KI pada gagal jantung?", back: "Verapamil (non-DHP CCB).", hint: "Melemaskan otot jantung" },
  { id: "fc-4", moduleId: "kardiovaskular", front: "Antidotum & parameter monitoring Warfarin vs Heparin?", back: "Warfarin → INR (antidot: Vit K / Phytomenadion). Heparin → aPTT (antidot: Protamin).", hint: "Monitoring koagulasi" },
  { id: "fc-5", moduleId: "kardiovaskular", front: "Target LDL pasien DM + gagal jantung + CKD (risiko sangat tinggi)?", back: "<55 mg/dL (dan reduksi >50% dari baseline).", hint: "PERKI 2022" },
  { id: "fc-6", moduleId: "kardiovaskular", front: "Efek samping khas Prazosin & cara mencegahnya?", back: "Hipotensi ortostatik → dosis awal diminum malam sebelum tidur.", hint: "α1-blocker" },
  { id: "fc-7", moduleId: "kardiovaskular", front: "Kapan obat hiperlipidemia statin (simvastatin) dihentikan sebelum hamil?", back: "Minimal 1–2 bulan sebelum merencanakan kehamilan (kategori X).", hint: "PERKI 2022" },
  { id: "fc-8", moduleId: "kardiovaskular", front: "Mengapa Clopidogrel + Omeprazol berinteraksi?", back: "Omeprazol menghambat CYP2C19 sehingga prodrug Clopidogrel gagal menjadi metabolit aktif.", hint: "Fase metabolisme" },
  { id: "fc-9", moduleId: "infeksi", front: "Efek samping khas 5 OAT utama (RHZES)?", back: "R: urin merah | H: neuritis perifer | Z: asam urat/gout | E: gangguan penglihatan | S: ototoksik & nefrotoksik.", hint: "PNPK TBC 2020" },
  { id: "fc-10", moduleId: "infeksi", front: "Profilaksis TB pada anak balita sehat serumah pasien BTA+?", back: "Isoniazid (INH) 5–20 mg/kgBB/hari selama 6 bulan.", hint: "Tatalaksana TBC anak" },
  { id: "fc-11", moduleId: "infeksi", front: "Substitusi TDF bila nefrotoksik (GFR <30 mL/menit)?", back: "Zidovudin (AZT) atau Abacavir.", hint: "PNPK HIV 2019" },
  { id: "fc-12", moduleId: "infeksi", front: "Antibiotik yang menyebabkan grey baby syndrome pada neonatus?", back: "Kloramfenikol.", hint: "Imaturitas enzim hati" },
  { id: "fc-13", moduleId: "infeksi", front: "Terapi MRSA lini pertama?", back: "Vankomisin (alternatif: Linezolid, Klindamisin, Kotrimoksazol, Daptomisin).", hint: "PAMKI" },
  { id: "fc-14", moduleId: "infeksi", front: "Jembatan keledai terapi Shigella & pilihan aman ibu hamil?", back: "SI-KO-CI (Kotrimoksazol, Ciprofloxacin). Ibu hamil → Azitromisin.", hint: "Konsensus Diare 2024" },
  { id: "fc-15", moduleId: "infeksi", front: "Terapi Toksoplasmosis ibu hamil <18 minggu tanpa infeksi janin?", back: "Spiramisin (tidak melewati sawar plasenta, cegah transmisi maternal).", hint: "PMK 28/2021" },
  { id: "fc-16", moduleId: "infeksi", front: "Jembatan keledai Otitis Media (OM AA KASEF)?", back: "Amoksisilin, Amoksiklav, Klindamisin, Sefuroksim / Seftriakson (alergi beta-laktam: Azitromisin).", hint: "PMK 28/2021" },
  { id: "fc-17", moduleId: "infeksi", front: "Perbandingan SMX : TMP dalam Kotrimoksazol?", back: "5 : 1 (mis. 400 mg Sulfametoksazol + 80 mg Trimetoprim).", hint: "Hambat asam tetrahidrofolat" },
  { id: "fc-18", moduleId: "cerna-nafas", front: "Laksatif pilihan untuk konstipasi opioid vs lansia?", back: "Opioid → Bisakodil (stimulan). Lansia → Laktulosa (osmotik).", hint: "Keamanan & mekanisme" },
  { id: "fc-19", moduleId: "cerna-nafas", front: "Terapi pencegahan ensefalopati hepatik pada sirosis?", back: "Laktulosa.", hint: "Menurunkan amonia" },
  { id: "fc-20", moduleId: "cerna-nafas", front: "Terapi lini pertama eradikasi H. pylori?", back: "PPI + Klaritromisin + Amoksisilin (alergi penisilin → ganti Metronidazol).", hint: "Dipiro 12th ed" },
  { id: "fc-21", moduleId: "cerna-nafas", front: "Terapi awal PPOK Grup E (GOLD 2024)?", back: "LABA + LAMA (mis. Formoterol + Tiotropium).", hint: "≥2 eksaserbasi / ≥1 rawat inap" },
  { id: "fc-22", moduleId: "cerna-nafas", front: "Mengapa pasien inhaler kortikosteroid (Budesonid) wajib berkumur?", back: "Mencegah kandidiasis orofaringeal (Candida albicans).", hint: "Konseling PIO" },
  { id: "fc-23", moduleId: "cerna-nafas", front: "Antihistamin non-sedasi paling aman untuk supir: Loratadin vs Cetirizin?", back: "Loratadin (efek sedasi lebih rendah dari Cetirizin).", hint: "Gen-2 antihistamin" },
  { id: "fc-24", moduleId: "endokrin-saraf", front: "Obat DM tipe 2 yang membantu menurunkan progresi CKD albuminuria?", back: "SGLT-2 inhibitor (Dapagliflozin, Empagliflozin); alternatif: GLP-1 RA.", hint: "PERKENI 2021" },
  { id: "fc-25", moduleId: "endokrin-saraf", front: "Terapi hipertiroid kehamilan TM1 vs TM2–3?", back: "TM1: Propiltiourasil (PTU). TM2–3: Metimazol.", hint: "Dipiro 12th ed" },
  { id: "fc-26", moduleId: "endokrin-saraf", front: "Obat epilepsi paling teratogenik vs paling aman untuk ibu hamil?", back: "Paling teratogenik: Asam Valproat. Paling aman: Lamotrigin, Levetiracetam, Okskarbazepin.", hint: "Malformasi kongenital" },
  { id: "fc-27", moduleId: "endokrin-saraf", front: "Cara minum Alendronat (bifosfonat osteoporosis)?", back: "Pagi hari ≥30 menit sebelum makan, air putih, posisi tegak ≥30 menit (cegah iritasi esofagus).", hint: "KIE wajib" },
  { id: "fc-28", moduleId: "endokrin-saraf", front: "Terapi DMARD biologis bila Metotreksat gagal pada RA?", back: "Infliksimab (TNF-α inhibitor).", hint: "ACR 2021" },
  { id: "fc-29", moduleId: "endokrin-saraf", front: "Antidotum Benzodiazepin, Metotreksat, Paracetamol, Beta-blocker?", back: "BZD → Flumazenil | MTX → Kalsium folinat (Leucovorin) | PCT → Asetilsistein | BB → Glukagon.", hint: "Toksikologi IGD" },
  { id: "fc-30", moduleId: "kalkulasi-resep", front: "Rumus ClCr Cockcroft-Gault (pria & wanita)?", back: "[(140 − umur) × BB] / (72 × SCr). Wanita dikali 0,85.", hint: "Fungsi ginjal" },
  { id: "fc-31", moduleId: "kalkulasi-resep", front: "Rumus dosis Carboplatin (Formula Calvert)?", back: "Target AUC × (GFR + 25).", hint: "Onkologi" },
  { id: "fc-32", moduleId: "kalkulasi-resep", front: "Arti singkatan Latin: S bdd gtt II ods?", back: "Tandai: sehari 2 kali 2 tetes pada kedua mata.", hint: "Bahasa resep" },
  { id: "fc-33", moduleId: "kalkulasi-resep", front: "Rumus tetes infus per menit (TPM)?", back: "(Volume mL × faktor tetes) / waktu (menit). Makro dewasa = 20, mikro anak = 60.", hint: "Infus" },
  { id: "fc-34", moduleId: "manajemen-ekonomi", front: "Jumlah minimal Apoteker di Industri Farmasi, IOT, UKOT?", back: "Industri = 3 Apoteker | IOT/IEBA = 1 Apoteker | UKOT/UMOT = 1 TTK.", hint: "PP 51/2009" },
  { id: "fc-35", moduleId: "manajemen-ekonomi", front: "Aturan SP Narkotika vs Psikotropika/OOT?", back: "1 SP Narkotika hanya untuk 1 jenis narkotika. Psikotropika, Prekursor, dan OOT masing-masing terpisah.", hint: "PMK 3/2015" },
  { id: "fc-36", moduleId: "manajemen-ekonomi", front: "BUD vaksin BCG, Campak/MR, Polio, dan IPV/DT/Td/DPT-HB-Hib?", back: "BCG: 3 jam | Campak & MR: 6 jam | Polio: 2 minggu | IPV, DT, Td, DPT-HB-Hib: 4 minggu.", hint: "Suhu 2–8°C" },
  { id: "fc-37", moduleId: "manajemen-ekonomi", front: "Prioritas eliminasi pertama anggaran VEN-ABC?", back: "NA → NB → NC, kemudian EA → EB → EC.", hint: "Efisiensi pengadaan RS" },
  { id: "fc-38", moduleId: "manajemen-ekonomi", front: "Rumus EOQ bila biaya simpan dalam Rp vs %?", back: "√[(2 × Kebutuhan × Biaya Pesan) / Biaya Simpan]. Dalam Rp: tidak dikali harga beli; dalam %: kalikan harga beli.", hint: "Pengadaan ekonomis" },
  { id: "fc-39", moduleId: "manajemen-ekonomi", front: "Perbedaan ACER, ICER, dan ICUR?", back: "ACER = Cost/Efek | ICER = ΔCost/ΔEfek (CEA) | ICUR = ΔCost/ΔQALY (CUA).", hint: "Farmakoekonomi" },
  { id: "fc-40", moduleId: "industri-qc", front: "Jembatan keledai rumus sampling bahan baku (Pegawai Nagita Raffi)?", back: "P = 0,4√n (identitas) | N = 1 + √n (homogen terkualifikasi) | R = 1,5√n (herbal/belum terkualifikasi).", hint: "CPOB" },
  { id: "fc-41", moduleId: "industri-qc", front: "Rumus MC (Moisture Content) vs LOD?", back: "MC = (W awal − W akhir)/W akhir × 100%. LOD = (W awal − W akhir)/W awal × 100%.", hint: "Evaluasi granul" },
  { id: "fc-42", moduleId: "industri-qc", front: "Media uji disolusi terbanding (3 pH)?", back: "pH 1,2 (HCl), pH 4,5 (dapar asetat), pH 6,8 (dapar fosfat).", hint: "Bioekivalensi" },
  { id: "fc-43", moduleId: "industri-qc", front: "Syarat uji friabilitas & keseragaman ukuran tablet?", back: "Friabilitas ≤1,0%. Diameter ≤3 × tebal tablet.", hint: "Farmakope" },
  { id: "fc-44", moduleId: "industri-qc", front: "Perbedaan Capping, Laminating, dan Mottling pada tablet?", back: "Capping: bagian atas/bawah lepas | Laminating: belah ≥2 lapis | Mottling: warna tidak merata.", hint: "Solusi capping: tambah binder/PVP" },
  { id: "fc-45", moduleId: "industri-qc", front: "Rumus MACO validasi pembersihan?", back: "MACO = (1 / Safety Factor) × (MSD produk X / MDD produk Y) × 10⁶ mg/kg.", hint: "CPOB" },
  { id: "fc-46", moduleId: "industri-qc", front: "Penguraian limbah β-laktam sebelum ke IPAL?", back: "Hidrolisis basa pH 10–12 menggunakan NaOH atau Na₂CO₃.", hint: "Cegah resistensi mikroba" },
  { id: "fc-47", moduleId: "industri-qc", front: "Urutan tekanan udara CPOB sediaan umum?", back: "Ruang Pengemasan Primer (+++) > Ruang Antara (++) > Pengemasan Sekunder (+) > Luar (0).", hint: "POPP CPOB" },
  { id: "fc-48", moduleId: "industri-qc", front: "Senyawa marker Meniran, Sambiloto, Kumis Kucing, Mengkudu?", back: "Meniran: Filantin | Sambiloto: Andrografolid | Kumis Kucing: Sinensetin | Mengkudu: Scopoletin.", hint: "Fitokimia/IOT" },
  { id: "fc-49", moduleId: "industri-qc", front: "Instrumen untuk analisis kadar cemaran logam berat (Pb)?", back: "AAS (Spektrofotometri Serapan Atom).", hint: "QC cemaran logam" },
];
