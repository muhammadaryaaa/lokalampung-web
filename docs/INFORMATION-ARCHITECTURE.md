# Information Architecture & User Flow — LokaLampung v2

## 1. Sitemap & Struktur URL

Semua rute dirancang deskriptif, ramah SEO, dan dapat diakses langsung tanpa hash-routing:

| URL | Halaman | Fungsi Utama |
|---|---|---|
| `/` | Beranda | Hero, Pengantar Lampung, Ruwa Jurai, Budaya Unggulan, Budaya Hari Ini, Jalur Eksplorasi, Preview Peta/Aksara/Games, Penutup |
| `/sejarah` | Sejarah Lampung | Scrollytelling 6+ periode sejarah dengan label bukti & referensi |
| `/budaya` | Ensiklopedia Budaya | Katalog 45+ entri budaya dengan pencarian, filter kategori/wilayah/jurai, sort, paginasi, favorit |
| `/budaya/[slug]` | Detail Budaya | Halaman artikel lengkap: deskripsi, sejarah, filosofi, fungsi, karakteristik, galeri, rekomendasi terkait, referensi, Web Share |
| `/peta` | Peta Persebaran Budaya | Peta Leaflet 15 kabupaten/kota + batas wilayah GeoJSON + panel detail wilayah + fallback daftar |
| `/belajar` | Belajar Bahasa & Aksara | Jalur belajar 4 tahap, 20 Kelabai Surat, Anak Surat, tanda baca, kanvas tulis interaktif, Kamus Mini A/O, percakapan & kuis |
| `/bermain` | Arena Bermain Budaya | 6 minigame interaktif (Kuis, Tebak Budaya, Susun Aksara, Pasangkan Kata, Puzzle Budaya, Tebak Wilayah) + lencana XP |
| `/galeri` | Galeri Budaya | Grid editorial/masonry foto budaya dengan filter kategori, lightbox, & keterangan lisensi |
| `/tentang` | Tentang LokaLampung | Visi, misi, metode verifikasi, falsafah *Piil Pesenggiri*, profil tim *HTML - How To Make Lumpia* |
| `/kontribusi` | Kontribusi Budaya | Formulir pengajuan data/koreksi budaya tervalidasi dengan moderasi pra-publikasi |
| `/cari` | Pencarian Global & Tanya Loka | Pencarian terpadu lintas entri, wilayah, sejarah, bahasa, aksara + asisten Tanya Loka |

## 2. Struktur Navigasi

- **Primary Navbar (Sticky/Fixed):** Logo Siger + LokaLampung, 8 tautan utama (`Beranda`, `Sejarah`, `Ensiklopedia`, `Peta`, `Belajar`, `Games`, `Galeri`, `Tentang`), tombol `Cari (⌘K)`, lencana `XP`, dan tombol `Kontribusi`.
- **Mobile Drawer:** Grid 2 kolom dengan target sentuh minimal `44px`, akses cepat ke seluruh 10 halaman + pencarian.
- **Footer:** 4 kolom informatif — Identitas & Falsafah, Navigasi Eksplorasi, Wilayah & Jurai, serta Kontribusi & Sumber Data.

## 3. Hubungan Antar-Entitas Data

```
Wilayah (15 Kab/Kota) ──< memiliki >── Budaya (45+ Entri)
        │                                     │
        ├── jurai: Pepadun / Saibatin / Campuran
        └── koordinat & GeoJSON ──> Peta Interaktif (/peta)

Budaya (45+ Entri)
        ├── category (17 kategori resmi)
        ├── relatedIds ──> Rekomendasi Budaya (/budaya/[slug])
        ├── galleryImages ──> Galeri Visual (/galeri)
        └── quizFacts ──> Arena Bermain (/bermain)
```

## 4. Alur Pencarian Global (`/cari` & Modal `⌘K`)

1. Pengguna menekan `⌘K` / `Ctrl+K` atau mengetik di bilah pencarian Hero/Navbar.
2. Pencarian memindai secara serentak:
   - **Ensiklopedia Budaya** (judul, deskripsi, kategori, wilayah, tag)
   - **15 Wilayah Kabupaten/Kota** (nama, ibu kota, jurai, deskripsi)
   - **Sejarah Lampung** (periode, judul, situs)
   - **Kamus & Aksara** (kosakata Dialek A/O, huruf induk)
3. Hasil dikelompokkan berdasarkan tipe dengan tautan langsung ke halaman tujuan.
