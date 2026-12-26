import { KAMUS_DATA } from "./aksara";
import { CULTURE_ENTRIES } from "./cultures";
import { REGIONS_15 } from "./regions";
import { EVIDENCE_LABELS, SEJARAH_CHAPTERS } from "./sejarah";
import { DATA_SOURCES } from "./sources";

export type WorldInteractableKind = "pemandu" | "warga" | "rumah" | "portal" | "artefak" | "sejarah";

export interface DialogLink {
  label: string;
  href: string;
}

export interface DialogChoice {
  label: string;
  nextId: string;
}

export interface DialogNode {
  id: string;
  text: string;
  evidenceLabel?: string;
  lampungNote?: string;
  choices?: DialogChoice[];
}

export interface WorldDialogEntry {
  id: string;
  kind: WorldInteractableKind;
  speakerName: string;
  speakerRole: string;
  speakerTone: string;
  dialectTag?: string;
  greetingBubble: string;
  bubbleShort: string;
  image?: string;
  note: string;
  startNodeId: string;
  nodes: Record<string, DialogNode>;
  links: DialogLink[];
  sources: DialogLink[];
  askPrompt: string;
  quiz?: {
    chapterIndex: number;
    options: string[];
    answer: string;
  };
}

function kamus(id: string) {
  return KAMUS_DATA.find((k) => k.id === id);
}

function sourceLinks(ids: string[]): DialogLink[] {
  return ids
    .map((id) => DATA_SOURCES[id])
    .filter(Boolean)
    .map((s) => ({ label: s.title, href: s.url }));
}

const kTabik = kamus("k1"); // Tabik pun
const kTerima = kamus("k2"); // Teghimo kasih
const kKabar = kamus("k3"); // Api kabagh / Nyo kabagh
const kDuduk = kamus("k30"); // Mejong pai
const kRumah = kamus("k11"); // Lamban / Nuwo
const kAir = kamus("k12"); // Way
const kSiang = kamus("k22"); // Kak derani
const kKeMana = kamus("k54"); // Mit dipa / Adek kedow
const kDariMana = kamus("k53"); // Jak ipa / Anjak kedow
const kSama = kamus("k27"); // Jama-jama

const KAMUS_SOURCE = sourceLinks(["had_lappung"]);

export function buildWorldDialogCatalog(): Record<string, WorldDialogEntry> {
  const catalog: Record<string, WorldDialogEntry> = {};

  // 1. Pemandu Utama
  catalog["pemandu"] = {
    id: "pemandu",
    kind: "pemandu",
    speakerName: "Raka",
    speakerRole: "Pemandu LokaLampung",
    speakerTone: "Hangat dan terstruktur",
    dialectTag: "Dialek A & O",
    greetingBubble: `${kTabik?.dialekA ?? "Tabik pun"}, siap menjelajah?`,
    bubbleShort: "Pemandu",
    note: "Panduan dunia 3D · Bangunan dan Siger di sini merupakan visualisasi interpretatif.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kTabik?.dialekA ?? "Tabik pun"}. Saya Raka, pemandu di dunia Sang Bumi Ruwa Jurai ini. Di sekelilingmu ada 15 gerbang kabupaten/kota, lima koleksi budaya di utara, enam tugu sejarah di selatan, dua rumah adat, serta warga yang bisa kamu ajak bicara.`,
        lampungNote: `"${kTabik?.dialekA ?? "Tabik pun"}" (${kTabik?.indonesia ?? "Selamat datang / Permisi"}) — Kamus LokaLampung.`,
        choices: [
          { label: "Apa saja yang bisa saya kunjungi?", nextId: "tempat" },
          { label: "Bagaimana cara mengumpulkan XP?", nextId: "xp" },
          { label: "Apakah bentuk 3D ini akurat secara sejarah?", nextId: "interpretatif" },
        ],
      },
      tempat: {
        id: "tempat",
        text: "Lingkar luar berisi 15 gerbang wilayah berdasarkan urutan data provinsi, bukan posisi peta geografis. Di sisi utara terdapat lima koleksi budaya: Kain Tapis, Siger, Gamolan Pekhing, Nuwo Sesat, dan Lamban Pesagi. Di sisi selatan ada jalur enam bab sejarah Lampung.",
        choices: [
          { label: "Ceritakan dua rumah adat di dekat sini", nextId: "rumah" },
          { label: "Bagaimana cara mengumpulkan XP?", nextId: "xp" },
          { label: "Kembali ke awal", nextId: "start" },
        ],
      },
      rumah: {
        id: "rumah",
        text: `Di sisi barat berdiri visualisasi Nuwo Sesat (balai adat Pepadun), sedangkan di sisi timur berdiri Lamban Pesagi (rumah panggung Saibatin). Dalam bahasa Lampung, rumah disebut "${kRumah?.dialekA}" (Dialek A) atau "${kRumah?.dialekO}" (Dialek O).`,
        lampungNote: `"${kRumah?.dialekA}" / "${kRumah?.dialekO}" (${kRumah?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Apakah bentuk 3D ini akurat secara sejarah?", nextId: "interpretatif" },
          { label: "Kembali ke awal", nextId: "start" },
        ],
      },
      xp: {
        id: "xp",
        text: "Setiap kali pertama kali menyapa dan membaca gerbang wilayah atau koleksi budaya, kamu mendapat +10 XP. Menyelesaikan kuis tiap bab sejarah secara berurutan memberi +20 XP. Semua progres tersimpan di penyimpanan progres LokaLampung yang sama.",
        choices: [
          { label: "Apa saja yang bisa saya kunjungi?", nextId: "tempat" },
          { label: "Kembali ke awal", nextId: "start" },
        ],
      },
      interpretatif: {
        id: "interpretatif",
        text: "Semua model 3D di dunia ini—termasuk Siger, Nuwo Sesat, Lamban Pesagi, dan tugu sejarah—adalah visualisasi interpretatif untuk belajar, bukan rekonstruksi arkeologis atau fotografi dokumentasi. Foto dokumentasi asli bisa kamu lihat di kartu Ensiklopedia atau halaman Budaya.",
        choices: [
          { label: "Apa saja yang bisa saya kunjungi?", nextId: "tempat" },
          { label: "Kembali ke awal", nextId: "start" },
        ],
      },
    },
    links: [
      { label: "Buka halaman Sejarah", href: "/sejarah" },
      { label: "Buka Ensiklopedia Budaya", href: "/budaya" },
    ],
    sources: [...KAMUS_SOURCE, ...sourceLinks(["lampungprov_portal"])],
    askPrompt: "Ceritakan gambaran umum budaya Lampung, perbedaan adat Pepadun dan Saibatin, serta tempat menarik di LokaLampung.",
  };

  // 2. Tiga Warga Berjalan (masing-masing punya nama, peran, gaya bicara, dialek)
  const tapisEntry = CULTURE_ENTRIES.find((c) => c.slug === "kain-tapis-lampung");
  catalog["warga-pepadun"] = {
    id: "warga-pepadun",
    kind: "warga",
    speakerName: "Bu Sari",
    speakerRole: "Penenun & Penjaga Cerita Pepadun",
    speakerTone: "Tenang dan ramah",
    dialectTag: "Dialek O (Nyow)",
    greetingBubble: `${kTabik?.dialekO}, ${kKabar?.dialekO}?`,
    bubbleShort: "Penenun Pepadun",
    note: "Warga adat Pepadun · Materi merujuk entri Kain Tapis & Nuwo Sesat.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kTabik?.dialekO}, ${kKabar?.dialekO}? Saya Bu Sari. Di lingkungan masyarakat Pepadun, kain Tapis dan balai musyawarah Nuwo Sesat selalu berjalan beriringan dalam berbagai upacara adat.`,
        lampungNote: `"${kKabar?.dialekO}" (${kKabar?.indonesia}, Dialek O) — Kamus LokaLampung.`,
        choices: [
          { label: "Bagaimana cara membuat Kain Tapis?", nextId: "tapis" },
          { label: "Apa arti motif pada Kain Tapis?", nextId: "motif" },
          { label: "Apa perbedaan Dialek O dan A?", nextId: "dialek" },
        ],
      },
      tapis: {
        id: "tapis",
        text: tapisEntry?.description ?? "Kain Tapis adalah kain tradisional berbentuk sarung yang ditenun dengan alat gedogan lalu dihiasi sulaman benang emas atau perak melalui teknik cucuk.",
        choices: [
          { label: "Apa arti motif pada Kain Tapis?", nextId: "motif" },
          { label: "Di mana sentra Tapis yang terkenal?", nextId: "sentra" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      motif: {
        id: "motif",
        text: tapisEntry?.philosophy ?? "Motif geometris, pucuk rebung, dan perahu pada kain tapis melambangkan keselarasan hubungan manusia dengan Tuhan, alam semesta, dan tatanan sosial masyarakat Lampung.",
        choices: [
          { label: "Di mana sentra Tapis yang terkenal?", nextId: "sentra" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      sentra: {
        id: "sentra",
        text: tapisEntry?.history ?? "Salah satu sentra pengrajin Kain Tapis yang paling dikenal berada di Desa Negeri Katon, Kabupaten Pesawaran. Tapis Lampung ditetapkan sebagai WBTb Indonesia pada 2013.",
        choices: [
          { label: "Kembali", nextId: "start" },
        ],
      },
      dialek: {
        id: "dialek",
        text: `Dalam Dialek O (Nyow) saya menyapa "${kKabar?.dialekO}", sedangkan saudara kita di wilayah Dialek A (Api) mengucapkan "${kKabar?.dialekA}". Untuk kata rumah, kami menyebut "${kRumah?.dialekO}", sementara Dialek A menyebut "${kRumah?.dialekA}".`,
        lampungNote: `"${kRumah?.dialekO}" / "${kRumah?.dialekA}" (${kRumah?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Bagaimana cara membuat Kain Tapis?", nextId: "tapis" },
          { label: "Kembali", nextId: "start" },
        ],
      },
    },
    links: [{ label: "Buka Kain Tapis di Ensiklopedia", href: "/budaya/kain-tapis-lampung" }],
    sources: [...sourceLinks(tapisEntry?.sourceIds ?? ["kemendikbud_wbtb"]), ...KAMUS_SOURCE],
    askPrompt: "Ceritakan proses menenun Kain Tapis Lampung dan perbedaannya dengan kain tradisional Lampung lainnya.",
  };

  const sigerEntry = CULTURE_ENTRIES.find((c) => c.slug === "siger-mahkota-lampung");
  catalog["warga-saibatin"] = {
    id: "warga-saibatin",
    kind: "warga",
    speakerName: "Pak Darma",
    speakerRole: "Perantau Pesisir Saibatin",
    speakerTone: "Lugas dan bersahabat",
    dialectTag: "Dialek A (Api)",
    greetingBubble: `${kKabar?.dialekA}? ${kKeMana?.dialekA}?`,
    bubbleShort: "Pesisir Saibatin",
    note: "Warga pesisir Saibatin · Materi merujuk entri Siger & data wilayah.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kKabar?.dialekA}? ${kDariMana?.dialekA}? Saya Pak Darma dari jalur pesisir Saibatin. Di tengah alun-alun ini kamu melihat mahkota Siger—simbol yang juga menyatukan masyarakat Lampung.`,
        lampungNote: `"${kDariMana?.dialekA}" (${kDariMana?.indonesia}, Dialek A) — Kamus LokaLampung.`,
        choices: [
          { label: "Apa beda Siger Pepadun dan Saibatin?", nextId: "siger" },
          { label: "Wilayah mana saja yang beradat Saibatin?", nextId: "wilayah" },
          { label: "Apa arti 'Way' dalam nama tempat?", nextId: "way" },
        ],
      },
      siger: {
        id: "siger",
        text: sigerEntry?.description ?? "Siger Pepadun memiliki sembilan lekuk (cucuk) melambangkan sembilan marga Abung Siwo Migo, sedangkan Siger Saibatin memiliki tujuh lekuk (sigokh pitu).",
        choices: [
          { label: "Apa filosofi Siger?", nextId: "filosofi" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      filosofi: {
        id: "filosofi",
        text: sigerEntry?.philosophy ?? "Melambangkan keagungan, kemuliaan perempuan Lampung, serta kesatuan wilayah adat.",
        choices: [
          { label: "Wilayah mana saja yang beradat Saibatin?", nextId: "wilayah" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      wilayah: {
        id: "wilayah",
        text: "Menurut data wilayah LokaLampung, masyarakat adat Saibatin antara lain berada di Kab. Lampung Selatan, Kab. Lampung Barat, Kab. Tanggamus, Kab. Pesawaran, dan Kab. Pesisir Barat.",
        choices: [
          { label: "Apa beda Siger Pepadun dan Saibatin?", nextId: "siger" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      way: {
        id: "way",
        text: `Di Lampung, kata "${kAir?.dialekA}" berarti air atau sungai. Itu sebabnya banyak nama daerah dan sungai memakai awalan Way, seperti Way Tulang Bawang dan Way Kambas.`,
        lampungNote: `"${kAir?.dialekA}" (${kAir?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Kembali", nextId: "start" },
        ],
      },
    },
    links: [{ label: "Buka Siger di Ensiklopedia", href: "/budaya/siger-mahkota-lampung" }],
    sources: [...sourceLinks(sigerEntry?.sourceIds ?? ["lampungprov_portal"]), ...KAMUS_SOURCE],
    askPrompt: "Jelaskan perbedaan Siger Pepadun dan Siger Saibatin serta wilayah sebaran masyarakat Saibatin di Lampung.",
  };

  catalog["warga-bahasa"] = {
    id: "warga-bahasa",
    kind: "warga",
    speakerName: "Siti",
    speakerRole: "Penutur Bahasa & Aksara",
    speakerTone: "Ceria dan ingin tahu",
    dialectTag: "Dialek A & O",
    greetingBubble: `${kSiang?.dialekA}! ${kDuduk?.dialekA}.`,
    bubbleShort: "Penutur Bahasa",
    note: "Penggiat kosakata dasar · Sumber: Kamus LokaLampung & pedoman Kantor Bahasa Lampung.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kSiang?.dialekA}! ${kDuduk?.dialekA}. Saya Siti. Kalau kamu ingin menyapa warga dengan ramah di Lampung, ada beberapa ungkapan pendek yang mudah diingat dari kamus kami.`,
        lampungNote: `"${kDuduk?.dialekA}" (${kDuduk?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Bagaimana bilang terima kasih?", nextId: "terima" },
          { label: "Bagaimana menyapa saat bertemu?", nextId: "sapa" },
          { label: "Apa itu Aksara Ka-Ga-Nga?", nextId: "aksara" },
        ],
      },
      terima: {
        id: "terima",
        text: `Kamu bisa mengucapkan "${kTerima?.dialekA}" untuk terima kasih, dan balasannya "${kSama?.dialekA}" (sama-sama). Ungkapan ini dipakai pada Dialek A maupun Dialek O di daftar kosakata LokaLampung.`,
        lampungNote: `"${kTerima?.dialekA}" (${kTerima?.indonesia}), "${kSama?.dialekA}" (${kSama?.indonesia}).`,
        choices: [
          { label: "Bagaimana menyapa saat bertemu?", nextId: "sapa" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      sapa: {
        id: "sapa",
        text: `Sapaan yang paling dikenal adalah "${kTabik?.dialekA}" (selamat datang atau permisi). Untuk menanyakan kabar, gunakan "${kKabar?.dialekA}" (Dialek A) atau "${kKabar?.dialekO}" (Dialek O).`,
        lampungNote: `"${kTabik?.dialekA}" (${kTabik?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Apa itu Aksara Ka-Ga-Nga?", nextId: "aksara" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      aksara: {
        id: "aksara",
        text: "Aksara Lampung (Had Lappung / Ka-Ga-Nga) terdiri atas 20 huruf induk yang bunyi vokalnya diubah menggunakan anak surat (tanda diakritik). Kamu bisa mencoba transliteratornya langsung di halaman Belajar.",
        choices: [
          { label: "Bagaimana bilang terima kasih?", nextId: "terima" },
          { label: "Kembali", nextId: "start" },
        ],
      },
    },
    links: [{ label: "Buka Lab Bahasa & Aksara", href: "/belajar" }],
    sources: KAMUS_SOURCE,
    askPrompt: "Ajarkan sapaan dasar Bahasa Lampung Dialek A dan Dialek O serta cara kerja anak huruf pada Aksara Ka-Ga-Nga.",
  };

  // 3. Dua Rumah Adat di Dalam Dunia
  const nuwoEntry = CULTURE_ENTRIES.find((c) => c.slug === "nuwo-sesat");
  catalog["rumah-nuwo-sesat"] = {
    id: "rumah-nuwo-sesat",
    kind: "rumah",
    speakerName: "Nuwo Sesat",
    speakerRole: "Balai Adat Pepadun · Visualisasi Interpretatif",
    speakerTone: "Informatif dan tenang",
    dialectTag: "Pepadun",
    greetingBubble: "Balai musyawarah Pepadun",
    bubbleShort: "Nuwo Sesat",
    image: nuwoEntry?.image,
    note: "Model 3D ini adalah visualisasi interpretatif, bukan rekonstruksi arsitektural akurat.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: nuwoEntry?.description ?? "Nuwo Sesat merupakan bangunan panggung besar berdenah terbuka yang berfungsi sebagai balai musyawarah adat.",
        choices: [
          { label: "Apa saja bagian utama Nuwo Sesat?", nextId: "bagian" },
          { label: "Apa makna keterbukaan ruangnya?", nextId: "filosofi" },
          { label: "Untuk upacara apa dipakai?", nextId: "fungsi" },
        ],
      },
      bagian: {
        id: "bagian",
        text: nuwoEntry?.characteristics?.join(". ") + "." || "Bagian utama terdiri dari Ijan Geladak (tangga), Anjungan, Pusiban, dan Ruang Tetabuhan.",
        choices: [
          { label: "Apa makna keterbukaan ruangnya?", nextId: "filosofi" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      filosofi: {
        id: "filosofi",
        text: nuwoEntry?.philosophy ?? "Keterbukaan ruang balai mencerminkan demokrasi musyawarah adat (Pepung).",
        choices: [
          { label: "Untuk upacara apa dipakai?", nextId: "fungsi" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      fungsi: {
        id: "fungsi",
        text: `Fungsi utama: ${nuwoEntry?.functionUse ?? "Musyawarah adat (Pepung) dan upacara Cakak Pepadun."}`,
        choices: [
          { label: "Apa saja bagian utama Nuwo Sesat?", nextId: "bagian" },
          { label: "Kembali", nextId: "start" },
        ],
      },
    },
    links: [{ label: "Lihat foto & detail Nuwo Sesat", href: "/budaya/nuwo-sesat" }],
    sources: sourceLinks(nuwoEntry?.sourceIds ?? ["lampungprov_portal", "kemendikbud_wbtb"]),
    askPrompt: "Jelaskan arsitektur, bagian-bagian ruang, dan fungsi adat Nuwo Sesat pada masyarakat Lampung Pepadun.",
  };

  const lambanEntry = CULTURE_ENTRIES.find((c) => c.slug === "lamban-pesagi");
  catalog["rumah-lamban-pesagi"] = {
    id: "rumah-lamban-pesagi",
    kind: "rumah",
    speakerName: "Lamban Pesagi",
    speakerRole: "Rumah Panggung Saibatin · Visualisasi Interpretatif",
    speakerTone: "Informatif dan tenang",
    dialectTag: "Saibatin",
    greetingBubble: "Rumah panggung berpasak kayu",
    bubbleShort: "Lamban Pesagi",
    image: lambanEntry?.image,
    note: "Model 3D ini adalah visualisasi interpretatif, bukan rekonstruksi arsitektural akurat.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: lambanEntry?.description ?? "Lamban Pesagi adalah rumah panggung vernakular masyarakat Lampung Barat yang dibangun dengan sistem sambungan pasak kayu tanpa paku logam.",
        choices: [
          { label: "Bagaimana sejarah Lamban Pesagi?", nextId: "sejarah" },
          { label: "Mengapa memakai pasak kayu?", nextId: "filosofi" },
        ],
      },
      sejarah: {
        id: "sejarah",
        text: lambanEntry?.history ?? "Dibangun oleh masyarakat adat di sekitar kaki Gunung Pesagi sebagai hunian keluarga besar. Ditetapkan sebagai WBTb Indonesia tahun 2014.",
        choices: [
          { label: "Mengapa memakai pasak kayu?", nextId: "filosofi" },
          { label: "Kembali", nextId: "start" },
        ],
      },
      filosofi: {
        id: "filosofi",
        text: lambanEntry?.philosophy ?? "Struktur fleksibel berpasak kayu melambangkan ketahanan dan keluwesan dalam menghadapi guncangan alam.",
        choices: [
          { label: "Bagaimana sejarah Lamban Pesagi?", nextId: "sejarah" },
          { label: "Kembali", nextId: "start" },
        ],
      },
    },
    links: [{ label: "Lihat foto & detail Lamban Pesagi", href: "/budaya/lamban-pesagi" }],
    sources: sourceLinks(lambanEntry?.sourceIds ?? ["kemendikbud_wbtb", "lampungprov_portal"]),
    askPrompt: "Jelaskan keunikan konstruksi pasak kayu tanpa paku pada rumah adat Lamban Pesagi di Lampung Barat.",
  };

  // 6. Enam Warga Tambahan agar dunia terasa hidup seperti open world
  const gamolanEntry = CULTURE_ENTRIES.find((c) => c.slug === "gamolan-pekhing");
  catalog["warga-tapis"] = {
    id: "warga-tapis",
    kind: "warga",
    speakerName: "Mbak Ratna",
    speakerRole: "Pengamat Tenun Tapis",
    speakerTone: "Teliti dan hangat",
    dialectTag: "Dialek O (Nyow)",
    greetingBubble: `${kTabik?.dialekO}, lihat tenun ini`,
    bubbleShort: "Tenun Tapis",
    note: "Warga area museum utara · Merujuk entri Kain Tapis.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kTabik?.dialekO}! Di belakang saya ada miniatur alat tenun Kain Tapis. Dulu benang kapas ditenun dengan alat bukan mesin (gedogan), lalu disulam benang emas atau perak dengan teknik cucuk.`,
        lampungNote: `"${kTabik?.dialekO}" (${kTabik?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Kapan Kain Tapis ditetapkan WBTb?", nextId: "wbtb" },
          { label: "Di mana sentra perajinnya?", nextId: "sentra" },
        ],
      },
      wbtb: {
        id: "wbtb",
        text: "Kain Tapis Lampung tercatat ditetapkan sebagai Warisan Budaya Takbenda (WBTb) Indonesia pada tahun 2013.",
        choices: [{ label: "Di mana sentra perajinnya?", nextId: "sentra" }, { label: "Kembali", nextId: "start" }],
      },
      sentra: {
        id: "sentra",
        text: tapisEntry?.history ?? "Salah satu sentra perajin Kain Tapis yang dikenal berada di Desa Negeri Katon, Kabupaten Pesawaran.",
        choices: [{ label: "Kembali", nextId: "start" }],
      },
    },
    links: [{ label: "Buka Kain Tapis", href: "/budaya/kain-tapis-lampung" }],
    sources: [...sourceLinks(tapisEntry?.sourceIds ?? ["kemendikbud_wbtb"]), ...KAMUS_SOURCE],
    askPrompt: "Bagaimana teknik cucuk pada sulaman benang emas Kain Tapis Lampung?",
  };

  catalog["warga-musik"] = {
    id: "warga-musik",
    kind: "warga",
    speakerName: "Bang Rudi",
    speakerRole: "Penabuh Gamolan Pekhing",
    speakerTone: "Antusias dan santai",
    dialectTag: "Dialek A (Api)",
    greetingBubble: "Dengar bilah bambu ini!",
    bubbleShort: "Musik Bambu",
    note: "Warga area museum utara · Merujuk entri Gamolan Pekhing.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kKabar?.dialekA}? Ini miniatur Gamolan Pekhing (Cetik), alat musik pukul dari tujuh hingga delapan bilah bambu dengan panjang bertingkat yang diikat rotan.`,
        lampungNote: `"${kKabar?.dialekA}" (${kKabar?.indonesia}, Dialek A) — Kamus LokaLampung.`,
        choices: [
          { label: "Dari mana asal tradisinya?", nextId: "asal" },
          { label: "Apa nilai filosofisnya?", nextId: "filosofi" },
        ],
      },
      asal: {
        id: "asal",
        text: gamolanEntry?.history ?? "Gamolan Pekhing lekat dengan tradisi Kepaksian Sekala Brak di Lampung Barat dan ditetapkan sebagai WBTb 2014.",
        choices: [{ label: "Apa nilai filosofisnya?", nextId: "filosofi" }, { label: "Kembali", nextId: "start" }],
      },
      filosofi: {
        id: "filosofi",
        text: gamolanEntry?.philosophy ?? "Keselarasan nada bambu yang berbeda ukuran melambangkan harmoni antaranggota masyarakat.",
        choices: [{ label: "Kembali", nextId: "start" }],
      },
    },
    links: [{ label: "Buka Gamolan Pekhing", href: "/budaya/gamolan-pekhing" }],
    sources: [...sourceLinks(gamolanEntry?.sourceIds ?? ["kemendikbud_wbtb"]), ...KAMUS_SOURCE],
    askPrompt: "Ceritakan sejarah dan cara memainkan alat musik tradisional Gamolan Pekhing dari Lampung Barat.",
  };

  catalog["warga-sejarah"] = {
    id: "warga-sejarah",
    kind: "warga",
    speakerName: "Pak Hasan",
    speakerRole: "Pengisah Jejak Sejarah",
    speakerTone: "Tenang dan hati-hati pada sumber",
    dialectTag: "Dialek A & O",
    greetingBubble: "Enam bab menunggu di selatan",
    bubbleShort: "Pengisah Sejarah",
    note: "Warga jalur sejarah selatan · Merujuk data SEJARAH_CHAPTERS.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kTabik?.dialekA}. Di sepanjang jalur selatan ini ada enam tugu sejarah—mulai dari situs megalitik Batu Brak, Tulang Bawang & Sriwijaya, Prasasti Hujung Langit (997 M), hingga lahirnya Provinsi Lampung tahun 1964.`,
        choices: [
          { label: "Mengapa tiap bab diberi label bukti?", nextId: "bukti" },
          { label: "Apa bukti tertulis tertua di daftar?", nextId: "tertua" },
        ],
      },
      bukti: {
        id: "bukti",
        text: "Supaya kita membedakan Temuan arkeologis, Bukti tertulis, Tradisi lisan, dan Penafsiran. Jika ada dua sumber berbeda, keduanya dicatat apa adanya.",
        choices: [{ label: "Apa bukti tertulis tertua di daftar?", nextId: "tertua" }, { label: "Kembali", nextId: "start" }],
      },
      tertua: {
        id: "tertua",
        text: "Prasasti Hujung Langit bertarikh 919 Saka (997 M) tercatat sebagai bukti tertulis independen tertua dari kawasan ini dalam sumber yang dipakai LokaLampung.",
        choices: [{ label: "Kembali", nextId: "start" }],
      },
    },
    links: [{ label: "Buka halaman Sejarah", href: "/sejarah" }],
    sources: sourceLinks(["damais_1962", "brin_purbawidya"]),
    askPrompt: "Ringkas linimasa sejarah Provinsi Lampung dari masa megalitik hingga 1964 berdasarkan bukti yang ada.",
  };

  catalog["warga-pesisir"] = {
    id: "warga-pesisir",
    kind: "warga",
    speakerName: "Ibu Lina",
    speakerRole: "Warga Pesisir Timur",
    speakerTone: "Akrab dan ceria",
    dialectTag: "Dialek A (Api)",
    greetingBubble: `${kSiang?.dialekA}! Angin laut segar`,
    bubbleShort: "Warga Pesisir",
    note: "Warga dekat Lamban Pesagi · Merujuk data wilayah pesisir Saibatin.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kSiang?.dialekA}! Lihat perahu-perahu kecil di laut sana. Banyak wilayah pesisir Lampung seperti Pesisir Barat, Tanggamus, dan Lampung Selatan memiliki tradisi maritim masyarakat Saibatin.`,
        lampungNote: `"${kSiang?.dialekA}" (${kSiang?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Apa khas Kab. Pesisir Barat?", nextId: "krui" },
          { label: "Apa arti 'Lawok' dalam bahasa Lampung?", nextId: "lawok" },
        ],
      },
      krui: {
        id: "krui",
        text: "Menurut data wilayah LokaLampung, Pesisir Barat (Krui) dikenal dengan Tenun Ikat Inuh Krui, Gulai Taboh Pesisir, tradisi Nyuncun Pahakh, serta kopi robusta dan damar mata kucing.",
        choices: [{ label: "Apa arti 'Lawok' dalam bahasa Lampung?", nextId: "lawok" }, { label: "Kembali", nextId: "start" }],
      },
      lawok: {
        id: "lawok",
        text: `Dalam kamus LokaLampung, kata "${kamus("k19")?.dialekA ?? "Lawok"}" berarti pantai atau laut, sedangkan "${kamus("k20")?.dialekA ?? "Gunung"}" berarti gunung.`,
        lampungNote: `"${kamus("k19")?.dialekA ?? "Lawok"}" (${kamus("k19")?.indonesia ?? "Pantai / Laut"}) — Kamus LokaLampung.`,
        choices: [{ label: "Kembali", nextId: "start" }],
      },
    },
    links: [{ label: "Pesisir Barat di Peta", href: "/peta?wilayah=pesisir-barat" }],
    sources: [...sourceLinks(["lampungprov_portal"]), ...KAMUS_SOURCE],
    askPrompt: "Ceritakan budaya maritim masyarakat adat Saibatin dan tradisi Tenun Ikat Inuh di Pesisir Barat.",
  };

  catalog["warga-muda"] = {
    id: "warga-muda",
    kind: "warga",
    speakerName: "Dimas",
    speakerRole: "Pelajar Aksara Ka-Ga-Nga",
    speakerTone: "Ringan dan penasaran",
    dialectTag: "Dialek O (Nyow)",
    greetingBubble: `${kKabar?.dialekO}? Yuk belajar angka`,
    bubbleShort: "Pelajar Aksara",
    note: "Warga taman alun-alun · Merujuk kosakata angka di kamus.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kKabar?.dialekO}? Saya sedang menghafal angka Bahasa Lampung dari kamus! Uniknya ada beberapa perbedaan bunyi antara Dialek A dan Dialek O.`,
        choices: [
          { label: "Sebutkan angka 1 sampai 5", nextId: "angka" },
          { label: "Apa makna 'Sang Bumi Ruwa Jurai'?", nextId: "semboyan" },
        ],
      },
      angka: {
        id: "angka",
        text: `Satu: Sai. Dua: Rua/Ruwa (A) atau Wo (O). Tiga: Telu (A) atau Tigo (O). Empat: Pak. Lima: Lima (A) atau Limo (O).`,
        lampungNote: "Sumber: Daftar kosakata angka Kamus LokaLampung.",
        choices: [{ label: "Apa makna 'Sang Bumi Ruwa Jurai'?", nextId: "semboyan" }, { label: "Kembali", nextId: "start" }],
      },
      semboyan: {
        id: "semboyan",
        text: "Semboyan Provinsi Lampung ini memayungi keragaman dua jurai adat utama (Pepadun dan Saibatin) beserta masyarakat multietnis yang hidup berdampingan.",
        choices: [{ label: "Kembali", nextId: "start" }],
      },
    },
    links: [{ label: "Buka Lab Bahasa", href: "/belajar" }],
    sources: KAMUS_SOURCE,
    askPrompt: "Ajarkan angka 1 sampai 10 dalam Bahasa Lampung Dialek A dan Dialek O.",
  };

  catalog["warga-adat"] = {
    id: "warga-adat",
    kind: "warga",
    speakerName: "Nenek Mina",
    speakerRole: "Penjaga Tata Krama",
    speakerTone: "Bijak dan lembut",
    dialectTag: "Dialek O (Nyow)",
    greetingBubble: `${kDuduk?.dialekO}, mampir sebentar`,
    bubbleShort: "Tata Krama",
    note: "Warga dekat Nuwo Sesat barat · Merujuk kosakata sopan santun.",
    startNodeId: "start",
    nodes: {
      start: {
        id: "start",
        text: `${kDuduk?.dialekO}. Di balai adat Nuwo Sesat di samping saya, setiap pertemuan selalu diawali sikap saling menghormati. Salah satu cara memulainya adalah lewat tutur kata yang santun.`,
        lampungNote: `"${kDuduk?.dialekO}" (${kDuduk?.indonesia}) — Kamus LokaLampung.`,
        choices: [
          { label: "Bagaimana meminta maaf dalam Bahasa Lampung?", nextId: "maaf" },
          { label: "Apa sapaan hormat untuk tamu?", nextId: "hormat" },
        ],
      },
      maaf: {
        id: "maaf",
        text: `Ucapkan "${kamus("k29")?.dialekO ?? "Mahap / Nyak kilu mahap"}". Dan bila berterima kasih atas kedatangan tamu: "${kamus("k35")?.dialekO ?? "Nerima kasih radu ratong"}".`,
        lampungNote: "Sumber: Kategori Sapaan Kamus LokaLampung.",
        choices: [{ label: "Apa sapaan hormat untuk tamu?", nextId: "hormat" }, { label: "Kembali", nextId: "start" }],
      },
      hormat: {
        id: "hormat",
        text: `Dalam kamus LokaLampung, kata ganti hormat untuk 'Anda' adalah "${kamus("k40")?.dialekO ?? "Puskam"}", dan untuk mempersilakan masuk gunakan "${kamus("k31")?.dialekO ?? "Poh ram kuruk"}".`,
        lampungNote: "Sumber: Kamus LokaLampung.",
        choices: [{ label: "Kembali", nextId: "start" }],
      },
    },
    links: [{ label: "Nuwo Sesat", href: "/budaya/nuwo-sesat" }],
    sources: [...sourceLinks(nuwoEntry?.sourceIds ?? ["lampungprov_portal"]), ...KAMUS_SOURCE],
    askPrompt: "Apa saja ungkapan sopan santun dan tata krama bertamu dalam adat masyarakat Lampung?",
  };

  // 7. 15 Gerbang Wilayah
  for (const r of REGIONS_15) {
    const isDialekO = r.dialect.includes("Dialek O") && !r.dialect.includes("Dialek A");
    const sapa = isDialekO ? kTabik?.dialekO ?? "Tabik pun" : kTabik?.dialekA ?? "Tabik pun";
    const relatedCultures = CULTURE_ENTRIES.filter((c) => c.regionIds.includes(r.id)).slice(0, 3);
    catalog[r.id] = {
      id: r.id,
      kind: "portal",
      speakerName: r.name,
      speakerRole: `Gerbang Wilayah · ${r.jurai}`,
      speakerTone: "Ringkas dan informatif",
      dialectTag: r.dialect,
      greetingBubble: `${sapa}, gerbang ${r.capital}`,
      bubbleShort: r.capital,
      note: `${r.dialect} · Ibu kota: ${r.capital}${r.verificationNote ? ` · ${r.verificationNote}` : ""}`,
      startNodeId: "start",
      nodes: {
        start: {
          id: "start",
          text: `${sapa}! Ini gerbang ${r.name} (ibu kota: ${r.capital}). ${r.summary}`,
          lampungNote: `"${sapa}" (${kTabik?.indonesia}) — Kamus LokaLampung.`,
          choices: [
            { label: "Apa budaya unggulannya?", nextId: "unggulan" },
            { label: "Bagaimana adat dan dialeknya?", nextId: "dialek" },
            ...(relatedCultures.length > 0
              ? [{ label: "Ada entri budaya terkait di LokaLampung?", nextId: "terkait" }]
              : []),
          ],
        },
        unggulan: {
          id: "unggulan",
          text: `Sorotan budaya di ${r.name}: ${r.culturalHighlights.join(", ")}.`,
          choices: [
            { label: "Bagaimana adat dan dialeknya?", nextId: "dialek" },
            { label: "Kembali", nextId: "start" },
          ],
        },
        dialek: {
          id: "dialek",
          text: `${r.name} tercatat dengan karakter adat ${r.jurai} dan ragam bahasa ${r.dialect}.`,
          choices: [
            { label: "Apa budaya unggulannya?", nextId: "unggulan" },
            { label: "Kembali", nextId: "start" },
          ],
        },
        ...(relatedCultures.length > 0
          ? {
              terkait: {
                id: "terkait",
                text: `Beberapa entri budaya yang terkait dengan ${r.name}: ${relatedCultures.map((c) => `${c.title} (${c.category})`).join("; ")}.`,
                choices: [
                  { label: "Apa budaya unggulannya?", nextId: "unggulan" },
                  { label: "Kembali", nextId: "start" },
                ],
              },
            }
          : {}),
      },
      links: [
        { label: `Lihat ${r.name} di Peta`, href: `/peta?wilayah=${r.id}` },
        ...relatedCultures.map((c) => ({ label: c.title, href: `/budaya/${c.slug}` })),
      ],
      sources: sourceLinks(["lampungprov_portal"]),
      askPrompt: `Ceritakan kebudayaan, sejarah singkat, dan kuliner khas dari ${r.name}, Provinsi Lampung.`,
    };
  }

  // 5. 5 Koleksi Artefak
  const ARTIFACT_SLUGS = [
    "kain-tapis-lampung",
    "siger-mahkota-lampung",
    "gamolan-pekhing",
    "nuwo-sesat",
    "lamban-pesagi",
  ];
  for (const slug of ARTIFACT_SLUGS) {
    const e = CULTURE_ENTRIES.find((c) => c.slug === slug);
    if (!e) continue;
    catalog[slug] = {
      id: slug,
      kind: "artefak",
      speakerName: e.title,
      speakerRole: `Koleksi Budaya · ${e.wbtbStatus || e.category}`,
      speakerTone: "Kuratorial dan jelas",
      dialectTag: e.jurai,
      greetingBubble: `${e.wbtbStatus || e.category}`,
      bubbleShort: e.title.split(" (")[0],
      image: e.image,
      note: [
        e.regionLabel,
        e.verificationStatus,
        e.imageType === "ilustrasi-ai" ? "Gambar: ilustrasi AI, bukan dokumentasi" : e.imageCaption,
      ]
        .filter(Boolean)
        .join(" · "),
      startNodeId: "start",
      nodes: {
        start: {
          id: "start",
          text: e.description,
          choices: [
            { label: "Bagaimana sejarahnya?", nextId: "sejarah" },
            { label: "Apa nilai filosofisnya?", nextId: "filosofi" },
            { label: "Untuk apa digunakan?", nextId: "fungsi" },
          ],
        },
        sejarah: {
          id: "sejarah",
          text: e.history,
          choices: [
            { label: "Apa nilai filosofisnya?", nextId: "filosofi" },
            { label: "Kembali", nextId: "start" },
          ],
        },
        filosofi: {
          id: "filosofi",
          text: e.philosophy,
          choices: [
            { label: "Untuk apa digunakan?", nextId: "fungsi" },
            { label: "Kembali", nextId: "start" },
          ],
        },
        fungsi: {
          id: "fungsi",
          text: e.functionUse,
          choices: [
            { label: "Bagaimana sejarahnya?", nextId: "sejarah" },
            { label: "Kembali", nextId: "start" },
          ],
        },
      },
      links: [{ label: "Buka di Ensiklopedia", href: `/budaya/${slug}` }],
      sources: sourceLinks(e.sourceIds),
      askPrompt: `Jelaskan sejarah, fungsi adat, dan keunikan ${e.title} di Provinsi Lampung.`,
    };
  }

  // 6. 6 Tugu Sejarah (bercabang per paragraf berlabel bukti + terhubung ke kuis bab)
  const allSites = SEJARAH_CHAPTERS.flatMap((c) => c.sites);
  SEJARAH_CHAPTERS.forEach((c, i) => {
    const answer = c.sites[0];
    const others = [...new Set(allSites.filter((s) => !c.sites.includes(s)))];
    const options = [others[i % others.length], others[(i + 4) % others.length]];
    options.splice(i % 3, 0, answer);

    const nodes: Record<string, DialogNode> = {
      start: {
        id: "start",
        text: `${c.title} (${c.range}). Pilih bagian catatan di bawah untuk membaca bukti yang tercatat.`,
        choices: c.body.map((b, bi) => ({
          label: `${bi + 1}. ${EVIDENCE_LABELS[b.kind]}`,
          nextId: `p-${bi}`,
        })),
      },
    };
    c.body.forEach((b, bi) => {
      nodes[`p-${bi}`] = {
        id: `p-${bi}`,
        text: b.text,
        evidenceLabel: EVIDENCE_LABELS[b.kind],
        choices: [
          ...c.body
            .map((nb, nbi) => ({ label: `Baca: ${EVIDENCE_LABELS[nb.kind]} (${nbi + 1})`, nextId: `p-${nbi}` }))
            .filter((_, nbi) => nbi !== bi)
            .slice(0, 2),
          { label: "Ringkasan bab", nextId: "start" },
        ],
      };
    });

    catalog[`bab-${i}`] = {
      id: `bab-${i}`,
      kind: "sejarah",
      speakerName: `Bab ${i + 1}: ${c.short}`,
      speakerRole: `Tugu Sejarah · ${c.range}`,
      speakerTone: "Berhati-hati pada sumber",
      greetingBubble: `Bab ${i + 1} · ${c.short}`,
      bubbleShort: `Bab ${i + 1}`,
      image: c.image,
      note: `${c.range} · Tugu di dunia 3D adalah visualisasi interpretatif`,
      startNodeId: "start",
      nodes,
      links: [{ label: "Buka halaman Sejarah", href: "/sejarah" }],
      sources: sourceLinks(c.sourceIds),
      askPrompt: `Jelaskan sejarah periode "${c.short}" (${c.range}) di Lampung beserta bukti arkeologis atau tertulisnya.`,
      quiz: {
        chapterIndex: i,
        options,
        answer,
      },
    };
  });

  return catalog;
}
