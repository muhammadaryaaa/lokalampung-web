# Panduan Deployment — LokaLampung v2 (Vercel + Supabase)

Proyek ini **terpisah sepenuhnya** dari proyek LokaLampung lama dan **tidak menggunakan Railway**.
Target produksi: **Vercel** (Next.js App Router) dengan penyimpanan kontribusi permanen di
**Supabase (PostgreSQL)**. Pengunjung publik tetap terbuka tanpa login/akun.

## Ringkasan arsitektur produksi

| Bagian | Layanan | Catatan |
|---|---|---|
| Frontend + API Routes | Vercel | `next build`, serverless |
| Antrean kontribusi | Supabase PostgreSQL | Tabel `culture_contributions`, akses hanya dari server |
| Moderasi | `/admin/kontribusi` | Terlindungi `ADMIN_MODERATION_TOKEN`, `noindex` |
| Tanya Loka AI | Gemini API (opsional) | Tanpa kunci: mode pencarian basis pengetahuan lokal |

Tanpa konfigurasi Supabase (lokal/offline), `POST /api/contributions` otomatis memakai
fallback berkas `data/contributions.json`. Di serverless berkas itu **tidak persisten**,
jadi untuk produksi Supabase wajib diisi. Bila Supabase terkonfigurasi tetapi tidak dapat
diakses, API membalas `503` secara jujur (tidak diam-diam jatuh ke berkas lokal).

## Langkah 1 — Buat proyek Supabase

1. Masuk ke [supabase.com](https://supabase.com), buat proyek baru
   (pilih region terdekat, mis. **Southeast Asia (Singapore)**), simpan kata sandi database.
2. Buka **SQL Editor**, tempel seluruh isi [`docs/supabase-schema.sql`](supabase-schema.sql), lalu **Run**.
   Skrip ini membuat tabel `culture_contributions`, indeks antrean, dan mengaktifkan
   **Row Level Security tanpa policy publik** — kunci anon tidak bisa membaca/menulis tabel ini.
3. Buka **Project Settings > API**, catat:
   - **Project URL** → untuk `SUPABASE_URL`
   - **service_role key** → untuk `SUPABASE_SERVICE_ROLE_KEY` (rahasia, bukan anon key)

> ⚠️ Kunci `service_role` melewati Row Level Security. Ia hanya boleh berada di environment
> server. Jangan pernah memberi awalan `NEXT_PUBLIC_`, menaruhnya di kode frontend,
> atau meng-commit-nya ke Git.

## Langkah 2 — Siapkan environment variable

Daftar lengkap ada di [`.env.example`](../.env.example):

| Variabel | Wajib produksi | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Ya | Domain final, mis. `https://lokalampung.vercel.app` (canonical, sitemap, robots, Open Graph) |
| `SUPABASE_URL` | Ya | Project URL Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya | Kunci service_role (server-only) |
| `ADMIN_MODERATION_TOKEN` | Ya | Token acak panjang untuk `/admin/kontribusi`, mis. hasil `openssl rand -hex 32` |
| `GEMINI_API_KEY` | Opsional | Mengaktifkan jawaban AI Tanya Loka (server-only) |
| `GEMINI_MODEL` | Opsional | Default `gemini-3.5-flash` |

Untuk lokal: `cp .env.example .env.local` lalu isi seperlunya (boleh kosong semua;
situs tetap jalan dengan fallback berkas lokal dan Tanya Loka mode lokal).

## Langkah 3 — Deploy ke Vercel

1. Push folder `lokalampung-web/` ke repository Git baru (terpisah dari repo lama).
   Pastikan `.env.local` tidak ikut ter-commit (sudah masuk `.gitignore`).
2. Di [vercel.com](https://vercel.com): **Add New > Project**, impor repository tersebut.
   - Framework Preset: **Next.js** (terdeteksi otomatis)
   - Root Directory: `lokalampung-web` (bila repository berisi folder lain di atasnya)
   - Build Command / Output: biarkan bawaan (`next build`)
3. Sebelum deploy pertama, buka **Environment Variables** dan isi semua variabel
   pada tabel Langkah 2 untuk environment **Production**
   (dan Preview bila ingin menguji moderasi di preview).
4. Klik **Deploy**. Setelah selesai, catat domain produksi Vercel.
5. Bila domain final berbeda dari perkiraan awal, perbarui `NEXT_PUBLIC_SITE_URL`
   ke domain tersebut lalu **Redeploy** agar sitemap/robots/Open Graph memakai domain yang benar.
   Hal yang sama berlaku bila kelak memakai domain kustom.

## Langkah 4 — Verifikasi sesudah deploy

1. Buka `https://<domain>/api/health` → `status: "ok"`, `regions: 15`.
2. Buka `https://<domain>/sitemap.xml` dan `https://<domain>/robots.txt` →
   URL memakai domain final; robots memblokir `/api/` dan `/admin/`.
3. Kirim satu kontribusi uji lewat `https://<domain>/kontribusi` →
   respons sukses dengan status antrean moderasi.
4. Buka `https://<domain>/admin/kontribusi`, masukkan `ADMIN_MODERATION_TOKEN` →
   kiriman uji tampil sebagai *Menunggu peninjauan* dengan label **Supabase PostgreSQL**.
   Uji tombol **Setujui**/**Tolak**, lalu periksa tab *Disetujui*/*Ditolak*.
5. Di dashboard Supabase (**Table Editor > culture_contributions**) pastikan baris uji
   tersimpan dengan status yang benar. Hapus baris uji bila tidak diperlukan.
6. Uji Tanya Loka: dengan `GEMINI_API_KEY` terisi jawaban memakai Gemini;
   tanpa kunci, widget menampilkan pemberitahuan mode pencarian lokal.

## Moderasi sehari-hari

- Buka `/admin/kontribusi`, masukkan token moderator (tersimpan hanya selama sesi tab).
- Filter **Menunggu** adalah antrean kerja; **Setujui**/**Tolak** mengubah status di database
  beserta waktu peninjauan (`reviewed_at`). Persetujuan di sini adalah keputusan kurasi —
  entri ensiklopedia tetap ditambahkan lewat dataset terkurasi `src/data/*`, bukan otomatis terbit.
- Ganti token dengan mengubah `ADMIN_MODERATION_TOKEN` di Vercel lalu redeploy;
  token lama langsung tidak berlaku.

## Pemeriksaan lokal sebelum deploy

```bash
npm install
node scripts/verify-data.mjs
npx tsc --noEmit
npm run build
node scripts/qa-e2e.mjs      # rute, Tanya Loka, kontribusi valid/invalid/honeypot, moderasi
node scripts/qa-browser.mjs  # Chrome headless: konsol, gambar, luapan horizontal
```

Skrip QA sengaja menjalankan server uji **tanpa** `SUPABASE_*` (memakai fallback berkas lokal
dan token moderator khusus QA) agar pengujian tidak menulis ke database produksi.
`qa-browser.mjs` mencari Chrome dari `CHROME_PATH` atau lokasi umum Windows/Linux/macOS.

## Catatan & batasan yang disadari

- **Rate limiting** kontribusi (5 kiriman/10 menit/IP) bersifat in-memory per instance
  serverless, bukan batas global. Cukup untuk meredam spam formulir sederhana;
  untuk kebutuhan lebih ketat tambahkan layanan rate limit terpusat.
- **Lampiran** formulir hanya menyimpan nama/ukuran berkas sebagai metadata;
  berkasnya sendiri tidak diunggah. Bila kelak perlu unggahan asli, gunakan Supabase Storage.
- **Fallback berkas lokal** hanya untuk pengembangan. Di Vercel tanpa Supabase,
  kiriman dapat hilang saat instance berganti.
- Alternatif hosting lama (Cloudflare/Netlify) tidak lagi menjadi jalur utama;
  `netlify.toml` dipertahankan apa adanya dan tidak dipakai pada deployment Vercel.
