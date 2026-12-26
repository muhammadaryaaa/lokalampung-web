# Design System — LokaLampung v2

## 1. Tema & Karakter Visual
- **Tema Utama:** Light Mode (`#F7F4EC` krem hangat sebagai latar utama).
- **Karakter:** Editorial budaya modern, bersih, kontras tinggi (WCAG 2.2 AA), tidak generik, dan berakar pada identitas visual Lampung.

## 2. Palet Warna (Color Tokens)
Didefinisikan pada `src/app/globals.css` (`@theme` & `:root`):

| Token | Hex | Peran |
|---|---|---|
| `--deep` / `tapisDeep` | `#2B0C10` | Marun tua — latar blok gelap, hero, footer, heading utama |
| `--forest` / `tapisMaroon` | `#5A161D` | Marun tapis — aksen interaktif, link, pita tumpal halaman terang |
| `--tapis-red` | `#8E2A2F` | Merah tapis — aksen sekunder |
| `--gold` / `tapisGold` | `#D4AF37` | Emas benang tapis & Siger — CTA utama, border aktif, garis progres |
| `--gold-soft` | `#E8CF7A` | Emas lembut — lencana, sorotan teks pada latar gelap |
| `--ivory` | `#F7F4EC` | Krem hangat — latar belakang utama seluruh halaman terang |
| `--sand` | `#EDE3CC` | Pasir hangat — section pemisah & panel sekunder |
| `--terra` | `#B84A39` | Terakota — label kategori, aksen Pepadun |
| `--sea` / `laut` | `#1F5F7A` | Biru laut — aksen wilayah pesisir Saibatin |
| `--ink` | `#202521` | Teks utama kontras tinggi |

## 3. Tipografi
- **Heading Editorial:** `Instrument Serif` (via `next/font/google`)
- **UI & Body:** `Plus Jakarta Sans` (via `next/font/google`)

## 4. Ornamen & Tekstur SVG Inline
- `.tx-band-gold` / `.tx-band-maroon`: pita tumpal / pucuk rebung sebagai pembatas tepi hero, navbar saat digulir, dan footer.
- `--tx-lattice`: motif belah ketupat tipis pada latar hero & blok gelap.
- `.siger-ornament`: stilisasi garis emas mahkota Siger sembilan lekuk (ornamen dekoratif).
