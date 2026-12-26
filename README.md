# LokaLampung v2 — Platform Digital Budaya Provinsi Lampung

**LokaLampung** adalah platform digital publik, interaktif, edukatif, dan responsif untuk dokumentasi, pembelajaran, serta pelestarian pengetahuan budaya lokal di seluruh **15 kabupaten/kota Provinsi Lampung**.

> Dikembangkan oleh **Kelompok HTML — How To Make Lumpia** (Mata Kuliah Pemrograman Web, Tema: *Creative Industry*):  
> 1. Muhammad Arya Putra (24311121)  
> 2. Abid Nur Pratama (24311053)  
> 3. Fauzy Restu Saputra (24311073)  

## Fitur Utama
- **Beranda Editorial:** Hero Menara Siger, pengantar *Sang Bumi Ruwa Jurai*, perbandingan Pepadun & Saibatin, Bento Budaya Unggulan, *Budaya Hari Ini*, *Jalur Eksplorasi*, Kuis Cepat, dan Aksara Spotlight.
- **Sejarah Scrollytelling (`/sejarah`):** 6 periode sejarah Lampung dengan label jenis bukti (*Bukti tertulis*, *Temuan arkeologis*, *Tradisi lisan*, *Penafsiran*) dan rujukan akademik.
- **Ensiklopedia Budaya (`/budaya` & `/budaya/[slug]`):** 73 entri terkurasi di 17 kategori dan 15 kabupaten/kota, lengkap dengan pencarian, filter, paginasi, favorit lokal, Web Share, dan rekomendasi terkait.
- **Peta Persebaran Budaya (`/peta`):** Peta interaktif Leaflet mencakup seluruh 15 kabupaten/kota + mode daftar aksesibel.
- **Belajar Bahasa & Aksara (`/belajar`):** 20 huruf induk *Kelabai Surat*, 11 *Anak Surat*, kanvas tulis interaktif, kamus mini Dialek A & O, percakapan sederhana, dan latihan membaca.
- **Arena Bermain (`/bermain`):** 6 minigame aktif (*Kuis Budaya*, *Tebak Budaya*, *Susun Aksara*, *Pasangkan Kata*, *Puzzle Budaya*, *Tebak Wilayah*) dengan XP dan lencana lokal.
- **Galeri Budaya (`/galeri`):** Grid editorial dengan filter dan lightbox interaktif.
- **Kontribusi Budaya (`/kontribusi`):** Formulir pengajuan/koreksi publik tervalidasi Zod + proteksi spam + antrean moderasi (`/api/contributions`).
- **Pencarian Global & Tanya Loka (`/cari` & `⌘K`):** Pencarian terpadu serta asisten budaya `/api/tanya-loka` (mendukung Gemini API atau mode pencarian lokal bila tanpa API key).

## Menjalankan Secara Lokal
```bash
cd lokalampung-web
npm install
cp .env.example .env.local   # opsional, untuk konfigurasi GEMINI_API_KEY
npm run verify:data
npm run dev
```
Buka `http://localhost:3000` di peramban Anda.

## Build Produksi
```bash
npm run build
npm run start
```

## Deployment Produksi (Vercel + Supabase)
Antrean kontribusi tersimpan permanen di Supabase PostgreSQL dan dimoderasi lewat `/admin/kontribusi`. Panduan langkah demi langkah: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md); skema database: [`docs/supabase-schema.sql`](docs/supabase-schema.sql); contoh environment: [`.env.example`](.env.example).
