# Product Requirements Document (PRD) — LokaLampung v2

**Versi Dokumen:** 2.0  
**Tanggal:** 8 Desember 2026  
**Mata Kuliah / Tema:** Pemrograman Web — Creative Industry  
**Tim Pengembang:** Kelompok **HTML - How To Make Lumpia**  
1. Muhammad Arya Putra (24311121)  
2. Abid Nur Pratama (24311053)  
3. Fauzy Restu Saputra (24311073)  

---

## 1. Latar Belakang & Permasalahan

Provinsi Lampung memiliki kekayaan budaya yang sangat beragam di bawah semboyan *Sang Bumi Ruwa Jurai* — perpaduan dua garis adat besar (**Lampung Pepadun** dan **Lampung Saibatin**) yang tersebar di 15 kabupaten/kota (13 kabupaten dan 2 kota). Namun, dokumentasi budaya Lampung di ruang digital saat ini menghadapi beberapa masalah utama:

1. **Fragmentasi Informasi:** Pengetahuan mengenai adat, sejarah, wastra, kuliner, bahasa, dan aksara tersebar di berbagai jurnal akademik, arsip daerah, dan situs berita tanpa satu ensiklopedia publik yang terkurasi.
2. **Kurangnya Pengalaman Interaktif:** Situs informasi daerah umumnya bersifat statis, kaku, dan kurang menarik bagi pelajar serta generasi muda.
3. **Bias Wilayah:** Banyak sumber hanya menyoroti Kota Bandar Lampung atau ikon populer (Siger, Tapis, Way Kambas), sementara warisan dari wilayah seperti Mesuji, Tulang Bawang Barat, Way Kanan, atau Pesisir Barat jarang terekspos.
4. **Keterbatasan Media Belajar Bahasa & Aksara:** Masyarakat kesulitan menemukan ruang latihan interaktif untuk memahami *Kelabai Surat* (20 huruf induk Aksara Lampung), *Anak Surat*, serta perbedaan Dialek A (Api) dan Dialek O (Nyow).

## 2. Tujuan Produk

1. Menyediakan **ensiklopedia budaya digital publik** yang akurat, bersumber jelas, dan bebas login/registrasi.
2. Menghadirkan representasi budaya yang adil dan proporsional untuk **seluruh 15 kabupaten/kota** di Provinsi Lampung.
3. Menyajikan **sejarah Lampung** dengan pendekatan *scrollytelling* yang membedakan bukti tertulis, temuan arkeologis, tradisi lisan, dan penafsiran sejarah.
4. Menyediakan **modul pembelajaran Bahasa & Aksara Lampung** (materi bertahap, kanvas tulis interaktif, audio fonetik, kamus dialek, dan kuis) serta **6+ minigame edukatif** dengan progres lokal (`localStorage`).
5. Mengintegrasikan **Peta Persebaran Budaya Interaktif** berbasis Leaflet & GeoJSON dengan fallback daftar aksesibel.
6. Menyediakan saluran **Kontribusi Budaya** yang tervalidasi (moderasi sebelum publikasi) dan **Tanya Loka** (asisten budaya berbasis data terverifikasi dengan fallback pencarian lokal).

## 3. Target Pengguna & User Persona

| Persona | Profil | Kebutuhan Utama |
|---|---|---|
| **Pelajar & Mahasiswa** | Usia 15–23 tahun di Lampung maupun perantauan | Materi tugas sejarah, belajar Aksara Lampung, kuis interaktif, dan sumber referensi yang dapat dikutip. |
| **Masyarakat Umum & Generasi Muda** | Pengguna mobile-first yang ingin mengenal budaya lokal | Antarmuka cepat, visual menarik, minigame seru, dan informasi kuliner/tradisi daerah asal. |
| **Wisatawan Domestik & Mancanegara** | Pengunjung yang merencanakan perjalanan ke Lampung | Peta budaya 15 kabupaten/kota, landmark sejarah, kuliner khas, dan etika adat (*Piil Pesenggiri*). |
| **Peneliti & Pemerhati Budaya** | Akademisi, guru muatan lokal, budayawan | Transparansi sumber data, pemisahan fakta vs tradisi lisan, serta formulir koreksi/kontribusi data. |

## 4. User Journey Utama

1. **Eksplorasi Awal (Beranda):** Pengunjung membuka beranda → melihat Hero fotografis Menara Siger & kolase Tapis/Sigeh Penguten → membaca pengantar *Ruwa Jurai* → mencoba *Budaya Hari Ini*, *Kuis Cepat*, atau *Aksara Spotlight* → menuju Ensiklopedia atau Peta.
2. **Pencarian & Pendalaman (Ensiklopedia):** Pengunjung menggunakan pencarian global (`⌘K` / `/cari`) atau filter kategori/wilayah/jurai → membuka halaman detail `/budaya/[slug]` → membaca filosofi, sejarah, referensi sumber → menyimpan ke Favorit Lokal atau membagikan via Web Share API.
3. **Pembelajaran & Bermain:** Pengunjung membuka `/belajar` → menyelesaikan 4 jalur belajar, menggambar 20 huruf induk di kanvas, mencari kosakata di Kamus Mini → menguji pemahaman di `/bermain` (6 gim edukatif) dan mengumpulkan XP & lencana di browser.
4. **Partisipasi Publik:** Pengunjung menemukan informasi budaya baru atau kekeliruan → membuka `/kontribusi` → mengisi formulir tervalidasi → data masuk ke antrean moderasi (tidak langsung terbit).

## 5. Functional Requirements (FR)

| ID | Fitur | Kriteria Keberhasilan |
|---|---|---|
| **FR-01** | **Beranda Editorial & Kurasi** | Menampilkan hero fotografis, pengantar Lampung, perbandingan *Ruwa Jurai*, Bento Budaya Unggulan, *Budaya Hari Ini*, Jalur Eksplorasi, preview peta/aksara/game, dan penutup. |
| **FR-02** | **Sejarah Scrollytelling** | 6+ bab kronologis dengan sticky panel, progress bar, filter/navigasi bab, label jenis bukti (`Bukti tertulis`, `Temuan arkeologis`, `Tradisi lisan`, `Penafsiran`), dan daftar pustaka. |
| **FR-03** | **Ensiklopedia Budaya (45+ Entri)** | Minimal 45 entri terverifikasi di 17 kategori & 15 kabupaten/kota. Mendukung pencarian, filter kategori, filter wilayah, filter jurai, pengurutan, paginasi, favorit lokal, dan halaman detail `/budaya/[slug]` dengan *related content* & referensi. |
| **FR-04** | **Peta Persebaran Budaya** | Peta Leaflet interaktif mencakup 15 kabupaten/kota dengan GeoJSON batas administratif/zona, penanda budaya, filter kategori & jurai, popup detail, navigasi ke ensiklopedia, serta tampilan daftar fallback. |
| **FR-05** | **Belajar Bahasa & Aksara** | Pengenalan dialek A & O, 20 *Kelabai Surat*, *Anak Surat*, tanda baca, kanvas latihan tulis (undo, clear, guide, trace check), audio WebAudio/Speech, kamus mini, percakapan, kuis, dan progres lokal. |
| **FR-06** | **Arena Bermain Budaya (6 Gim)** | 1) Kuis Budaya (level kesulitan), 2) Tebak Budaya, 3) Susun Aksara, 4) Pasangkan Kata, 5) Puzzle Budaya (gambar + timer + level), 6) Tebak Wilayah. Semua memiliki skor, feedback, penjelasan, dan tombol main ulang. |
| **FR-07** | **Galeri Budaya** | Grid editorial/masonry dengan filter kategori, lightbox interaktif, navigasi keyboard, caption, dan informasi sumber foto. Nol gambar rusak/kosong. |
| **FR-08** | **Tentang & Kontribusi Budaya** | Profil proyek, prinsip verifikasi, identitas kelompok **HTML - How To Make Lumpia**, serta formulir `/kontribusi` dengan validasi Zod, sanitasi, honeypot anti-spam, batas lampiran, dan API `/api/contributions`. |
| **FR-09** | **Pencarian Global & Tanya Loka** | Pencarian lintas entri, wilayah, sejarah, bahasa, aksara (`/cari` & modal `⌘K`), serta asisten **Tanya Loka** via `/api/tanya-loka` yang memakai AI jika `GEMINI_API_KEY` tersedia dan fallback ke pencarian basis pengetahuan lokal jika nonaktif. |

## 6. Non-Functional Requirements (NFR)

- **Akses Publik Tanpa Login:** Tidak ada autentikasi pengunjung; progres XP, lencana, jalur eksplorasi, dan favorit disimpan aman di `localStorage`.
- **Tema Utama:** **Light Mode** (`#F7F4EC` krem hangat, `#2B0C10` marun tua, `#5A161D` marun tapis, `#D4AF37` emas, `#B84A39` terakota, `#1F5F7A` biru laut).
- **Responsivitas:** Teruji pada lebar `360px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, dan `1920px` tanpa horizontal overflow.
- **Aksesibilitas:** Target WCAG 2.2 AA — semantic HTML, kontras warna memadai, fokus keyboard terlihat, `aria-live` pada umpan balik dinamis, dan menghormati `prefers-reduced-motion`.
- **SEO & Performa:** Next.js App Router metadata dinamis, Open Graph, Twitter Card, JSON-LD (`CulturalHeritage` / `WebSite`), `sitemap.xml`, `robots.txt`, optimasi WebP, dan lazy loading gambar.

## 7. Technology Requirements & Arsitektur

- **Framework:** Next.js 15/16 (App Router, TypeScript)
- **Styling:** Tailwind CSS + CSS Custom Properties (`src/styles/tokens.css`)
- **Animasi:** CSS Transitions/Keyframes + IntersectionObserver + `prefers-reduced-motion` (ringan, tanpa overhead bundle berlebih)
- **Peta:** Leaflet + OpenStreetMap + GeoJSON 15 Kabupaten/Kota Lampung
- **Validasi & Backend:** Zod + Next.js Route Handlers (`/api/contributions`, `/api/tanya-loka`, `/api/health`) + penyimpanan file JSON terstruktur (`data/contributions.json`) untuk moderasi lokal
- **Target Deployment Baru:** Cloudflare Pages / Vercel / Netlify (terpisah sepenuhnya dari proyek Railway lama).
