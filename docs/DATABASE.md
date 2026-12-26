# Arsitektur Penyimpanan & Data — LokaLampung v2

## 1. Pemisahan Data Budaya (Static TypeScript Dataset)
Seluruh data ensiklopedia, wilayah, sejarah, bahasa/aksara, dan bank soal permainan dipisahkan dari komponen UI di folder `src/data/`:
- `src/data/types.ts` — Skema tipe TypeScript
- `src/data/sources.ts` — Kamus referensi & URL sumber
- `src/data/regions.ts` — 15 profil Kabupaten/Kota + poligon peta
- `src/data/cultures.ts` — 73 entri budaya terkurasi di 17 kategori + 5 jalur eksplorasi
- `src/data/sejarah.ts` — 6 bab scrollytelling sejarah dengan label bukti
- `src/data/aksara.ts` — 20 Kelabai Surat, 11 Anak Surat, 20 entri kamus A/O, percakapan
- `src/data/games.ts` — Bank soal untuk 6 minigame edukatif

## 2. Penyimpanan Progres Lokal Pengunjung (Tanpa Login)
Progres XP, daftar favorit, langkah belajar selesai, huruf aksara yang sudah dilatih, dan lencana gim disimpan di `localStorage` peramban pada kunci `lokalampung_v2_progress` (`src/lib/progress.ts`).

## 3. Penyimpanan Antrean Kontribusi (Supabase / fallback berkas lokal)
Kiriman formulir `/kontribusi` masuk antrean moderasi dengan status awal `"pending_review"`
agar tidak langsung terbit sebelum diperiksa kurator.

- **Produksi:** tabel `culture_contributions` di Supabase PostgreSQL
  (skema: `docs/supabase-schema.sql`). Row Level Security aktif tanpa policy publik;
  akses baca/tulis hanya lewat service role dari server Next.js
  (`src/lib/supabase.ts` + `src/lib/contributions-store.ts`).
- **Lokal/offline:** bila `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` kosong,
  antrean disimpan di `data/contributions.json` dengan bentuk field yang sama.
- **Moderasi:** panel `/admin/kontribusi` (token `ADMIN_MODERATION_TOKEN`) membaca antrean
  dan mengubah status menjadi `approved`/`rejected` beserta `reviewed_at`.
  Persetujuan adalah keputusan kurasi; entri ensiklopedia tetap masuk lewat dataset `src/data/*`.

| Kolom Supabase | Field API | Tipe | Keterangan |
|---|---|---|---|
| `id` | `id` | uuid (lokal: string `contrib_...`) | ID unik tiket kontribusi |
| `status` | `status` | `pending_review` \| `approved` \| `rejected` | Status moderasi |
| `created_at` | `submittedAt` | timestamptz / ISO-8601 | Waktu pengajuan |
| `sender_name` | `senderName` | string | Nama pengirim (opsional, default `"Anonim"`) |
| `culture_name` | `cultureName` | string | Nama budaya / topik koreksi |
| `category` | `category` | string | Salah satu dari 17 kategori budaya |
| `region_id` | `regionId` | string | ID salah satu dari 15 kabupaten/kota |
| `description` | `description` | string | Deskripsi / detail koreksi |
| `source_reference` | `sourceReference` | string | Rujukan pendukung |
| `attachment_name` | `attachmentName` | string \| null | Nama berkas lampiran foto jika ada (metadata saja) |
| `attachment_size_bytes` | `attachmentSizeBytes` | bigint \| null | Ukuran lampiran (maks 2 MB) |
| `reviewed_at` | `reviewedAt` | timestamptz \| null | Waktu keputusan moderasi |
