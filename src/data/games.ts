import { CULTURE_ENTRIES } from "./cultures";
import { REGIONS_15 } from "./regions";
import { KAMUS_DATA } from "./aksara";

export interface QuizItem {
  id: string;
  level: "mudah" | "sedang" | "sulit";
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  sourceSlug: string;
}

export interface TebakBudayaItem {
  id: string;
  answer: string;
  category: string;
  region: string;
  image: string;
  clues: [string, string, string];
  explanation: string;
  sourceSlug: string;
}

export interface SusunAksaraItem {
  id: string;
  word: string;
  meaning: string;
  syllables: string[];
  hint: string;
  /** Susunan huruf induk + anak huruf (bila ada), sesuai ejaan Aksara Lampung. */
  parts?: { base: string; anak?: string[]; baca: string }[];
}

const QUIZ_MANUAL: QuizItem[] = [
  {
    id: "q1",
    level: "mudah",
    question: "Dua garis adat besar masyarakat asli Provinsi Lampung disebut...",
    options: ["Pepadun & Saibatin", "Minang & Melayu", "Dayak & Banjar", "Baduy & Sunda"],
    answerIndex: 0,
    explanation: "Lampung dikenal sebagai Sang Bumi Ruwa Jurai yang menaungi adat Pepadun (pedalaman) dan Saibatin (pesisir).",
    sourceSlug: "piil-pesenggiri",
  },
  {
    id: "q2",
    level: "mudah",
    question: "Jumlah huruf induk (Kelabai Surat) pada Aksara Lampung Ka-Ga-Nga adalah...",
    options: ["20 huruf", "18 huruf", "24 huruf", "26 huruf"],
    answerIndex: 0,
    explanation: "Kelabai Surat Aksara Lampung berjumlah 20 huruf induk, dimulai dari ka, ga, nga hingga ha, gha.",
    sourceSlug: "kelabai-surat-aksara-lampung",
  },
  {
    id: "q3",
    level: "mudah",
    question: "Tarian penyambutan tamu agung resmi Provinsi Lampung dengan suguhan sekapur sirih adalah...",
    options: ["Tari Sigeh Penguten", "Tari Melinting", "Tari Bedana", "Tari Tuping"],
    answerIndex: 0,
    explanation: "Tari Sigeh Penguten memadukan unsur tradisi Pepadun dan Saibatin dan ditetapkan sebagai WBTb 2014.",
    sourceSlug: "tari-sigeh-penguten",
  },
  {
    id: "q4",
    level: "sedang",
    question: "Alat musik pukul tradisional berbahan bilah bambu khas Lampung Barat adalah...",
    options: ["Gamolan Pekhing", "Talo Balak", "Gambus Lunik", "Gitar Klasik Lappung"],
    answerIndex: 0,
    explanation: "Gamolan Pekhing terbuat dari 7–8 bilah bambu yang disusun di atas rangka kayu dan diikat rotan.",
    sourceSlug: "gamolan-pekhing",
  },
  {
    id: "q5",
    level: "sedang",
    question: "Rumah panggung berkonstruksi pasak kayu tanpa paku besi dari Lampung Barat disebut...",
    options: ["Lamban Pesagi", "Nuwo Sesat", "Rumah Limas", "Sesat Agung"],
    answerIndex: 0,
    explanation: "Lamban Pesagi menggunakan sambungan pasak dan purus kayu sehingga fleksibel menghadapi getaran gempa.",
    sourceSlug: "lamban-pesagi",
  },
  {
    id: "q6",
    level: "sedang",
    question: "Pesta rakyat bertopeng saat Idulfitri di Lampung Barat yang berpuncak pada panjat pinang disebut...",
    options: ["Sekura Cakak Buah", "Nyuncun Pahakh", "Cakak Pepadun", "Nyambai"],
    answerIndex: 0,
    explanation: "Sekura Cakak Buah menjadi ajang silaturahmi akbar yang melebur status sosial di balik topeng.",
    sourceSlug: "sekura-cakak-buah",
  },
  {
    id: "q7",
    level: "sulit",
    question: "Prasasti tertua bertarikh 919 Saka (997 M) yang ditemukan di Lampung Barat adalah...",
    options: ["Prasasti Hujung Langit", "Prasasti Palas Pasemah", "Prasasti Batu Bedil", "Prasasti Pugung"],
    answerIndex: 0,
    explanation: "Prasasti Hujung Langit bertarikh 919 Saka (997 M) diteliti epigraf L.-C. Damais pada 1962.",
    sourceSlug: "prasasti-hujung-langit",
  },
  {
    id: "q8",
    level: "sulit",
    question: "Perbedaan jumlah lekuk antara Siger Pepadun dan Siger Saibatin adalah...",
    options: ["Pepadun 9 lekuk, Saibatin 7 lekuk", "Pepadun 7 lekuk, Saibatin 9 lekuk", "Keduanya 5 lekuk", "Pepadun 11 lekuk, Saibatin 5 lekuk"],
    answerIndex: 0,
    explanation: "Siger Pepadun berlekuk 9 (Abung Siwo Migo), sedangkan Siger Saibatin berlekuk 7 (Sigokh Pitu).",
    sourceSlug: "siger-mahkota-lampung",
  },
  {
    id: "q9",
    level: "sulit",
    question: "Undang-Undang yang menetapkan pembentukan Daerah Tingkat I Lampung pada 1964 adalah...",
    options: ["UU No. 14 Tahun 1964", "UU No. 5 Tahun 1974", "UU No. 22 Tahun 1999", "UU No. 10 Tahun 1960"],
    answerIndex: 0,
    explanation: "UU No. 14 Tahun 1964 mengesahkan Perppu No. 3 Tahun 1964 tentang pembentukan Provinsi Lampung.",
    sourceSlug: "provinsi-lampung-1964",
  },
];

const TEBAK_MANUAL: TebakBudayaItem[] = [
  {
    id: "tb1",
    answer: "Kain Tapis Lampung",
    category: "Pakaian Adat dan Kain Tradisional",
    region: "Kab. Pesawaran (Sentra Negeri Katon)",
    image: "/assets/photos/kain-tapis.webp",
    clues: [
      "Berbentuk sarung dari tenun benang kapas yang dihiasi sulaman benang emas.",
      "Menggunakan teknik sulam khusus yang disebut teknik cucuk.",
      "Ditetapkan sebagai Warisan Budaya Takbenda Indonesia pada 2013.",
    ],
    explanation: "Kain Tapis Lampung adalah wastra ikonik berhias benang emas dengan motif kapal, geometris, dan pucuk rebung.",
    sourceSlug: "kain-tapis-lampung",
  },
  {
    id: "tb2",
    answer: "Seruit",
    category: "Kuliner Khas",
    region: "Kab. Lampung Tengah & Pedalaman",
    image: "/assets/photos/seruit.webp",
    clues: [
      "Hidangan berbahan ikan sungai bakar seperti baung, patin, atau belida.",
      "Disajikan dengan sambal terasi yang dicampur tempoyak durian atau mangga muda.",
      "Dinikmati bersama keluarga besar dalam tradisi komunal bernama Nyeruit.",
    ],
    explanation: "Seruit melambangkan semangat kebersamaan Sakai Sambayan dalam budaya makan bersama masyarakat Lampung.",
    sourceSlug: "seruit-dan-tradisi-nyeruit",
  },
  {
    id: "tb3",
    answer: "Menara Siger Bakauheni",
    category: "Situs Sejarah dan Tempat Budaya",
    region: "Kab. Lampung Selatan",
    image: "/assets/photos/menara-siger.webp",
    clues: [
      "Berdiri di atas bukit menghadap langsung ke Selat Sunda sebagai gerbang Sumatera.",
      "Bentuknya mengadaptasi mahkota adat berlekuk sembilan berwarna emas.",
      "Diresmikan pada tahun 2008 di dekat Pelabuhan Bakauheni.",
    ],
    explanation: "Menara Siger menjadi penanda titik nol selatan Pulau Sumatera dan simbol identitas Provinsi Lampung.",
    sourceSlug: "menara-siger-bakauheni",
  },
  {
    id: "tb4",
    answer: "Gamolan Pekhing",
    category: "Musik dan Alat Musik",
    region: "Kab. Lampung Barat",
    image: "/assets/photos/gamolan-pekhing.webp",
    clues: [
      "Alat musik pukul tradisional berbahan 7–8 bilah bambu yang disusun bertingkat.",
      "Bilah bambu diikat dengan rotan pada kerangka kayu dan ditabuh dua pemukul.",
      "Berasal dari kawasan Kepaksian Sekala Brak, Lampung Barat.",
    ],
    explanation: "Gamolan Pekhing menghasilkan nada pentatonis hangat yang mengiringi tarian dan upacara adat Saibatin.",
    sourceSlug: "gamolan-pekhing",
  },
  {
    id: "tb5",
    answer: "Tari Tuping",
    category: "Tarian Tradisional",
    region: "Kab. Lampung Selatan",
    image: "/assets/photos/tari-tuping-kalianda.webp",
    clues: [
      "Dibawakan oleh 12 penari bertopeng kayu dengan karakter wajah berbeda.",
      "Berakar dari kisah penyamaran pasukan pengawal Pahlawan Nasional Radin Inten II.",
      "Berasal dari wilayah Kalianda dan Kuripan, Lampung Selatan.",
    ],
    explanation: "Tari Tuping 12 Wajah ditetapkan sebagai WBTb 2015 dan dipentaskan pada upacara adat Saibatin Lampung Selatan.",
    sourceSlug: "tari-tuping-kalianda",
  },
];

const SUSUN_MANUAL: SusunAksaraItem[] = [
  { id: "sa1", word: "TA-PI-SA", meaning: "Tapis (Kain adat bersulam emas)", syllables: ["ta", "pa", "sa"], hint: "Huruf dasar pembentuk kata Tapis" },
  { id: "sa2", word: "LA-MA-PU", meaning: "Lampung (Tanah Ruwa Jurai)", syllables: ["la", "ma", "pa"], hint: "Dimulai dari huruf 'la'" },
  { id: "sa3", word: "SA-GA-RA", meaning: "Siger (Mahkota adat)", syllables: ["sa", "ga", "ra"], hint: "Huruf 'sa', 'ga', lalu 'ra'" },
  { id: "sa4", word: "BA-LA-KA", meaning: "Balak (Besar)", syllables: ["ba", "la", "ka"], hint: "Kosakata Bahasa Lampung untuk 'besar'" },
  { id: "sa5", word: "NA-MA-YA", meaning: "Nemui (Bertamu / Ramah)", syllables: ["na", "ma", "ya"], hint: "Berhubungan dengan prinsip Nemui Nyimah" },
];

const PASANG_MANUAL = [
  { id: "pk1", lampung: "Tabik pun", indo: "Permisi / Salam hormat" },
  { id: "pk2", lampung: "Lamban / Nuwo", indo: "Rumah" },
  { id: "pk3", lampung: "Way", indo: "Air / Sungai" },
  { id: "pk4", lampung: "Mengan", indo: "Makan" },
  { id: "pk5", lampung: "Helau / Wawai", indo: "Baik / Indah" },
  { id: "pk6", lampung: "Balak", indo: "Besar" },
  { id: "pk7", lampung: "Lunik", indo: "Kecil" },
  { id: "pk8", lampung: "Gham", indo: "Kita" },
];

const PUZZLE_MANUAL = [
  { id: "pz1", title: "Menara Siger Bakauheni", image: "/assets/photos/menara-siger.webp", region: "Kab. Lampung Selatan" },
  { id: "pz2", title: "Tari Sigeh Penguten", image: "/assets/photos/tari-sigeh-penguten.webp", region: "Kota Bandar Lampung" },
  { id: "pz3", title: "Kain Tapis Lampung", image: "/assets/photos/kain-tapis.webp", region: "Kab. Pesawaran" },
  { id: "pz4", title: "Gajah Way Kambas", image: "/assets/photos/gajah-way-kambas.webp", region: "Kab. Lampung Timur" },
  { id: "pz5", title: "Punden Pugung Raharjo", image: "/assets/photos/pugung-raharjo.webp", region: "Kab. Lampung Timur" },
  { id: "pz6", title: "Rumah Adat Nuwo Sesat", image: "/assets/photos/nuwo-sesat.webp", region: "Provinsi Lampung" },
];

const WILAYAH_MANUAL = [
  {
    id: "tw1",
    regionId: "lampung-barat",
    clue: "Beribu kota di Liwa, berada di lereng Gunung Pesagi, pusat Kepaksian Sekala Brak, dan rumah bagi pesta topeng Sekura Cakak Buah.",
    options: ["Kab. Lampung Barat", "Kab. Lampung Timur", "Kab. Mesuji", "Kota Metro"],
    answerIndex: 0,
    fact: "Lampung Barat juga menyimpan situs megalitik Batu Brak dan Prasasti Hujung Langit (997 M).",
  },
  {
    id: "tw2",
    regionId: "lampung-timur",
    clue: "Beribu kota di Sukadana, menjadi rumah bagi Taman Nasional Way Kambas, Taman Purbakala Pugung Raharjo, serta Tari Melinting.",
    options: ["Kab. Lampung Selatan", "Kab. Lampung Timur", "Kab. Tulang Bawang", "Kab. Tanggamus"],
    answerIndex: 1,
    fact: "Way Kambas adalah salah satu pusat konservasi Gajah dan Badak Sumatera terpenting di dunia.",
  },
  {
    id: "tw3",
    regionId: "pesisir-barat",
    clue: "Beribu kota di Krui, menghadap langsung Samudera Hindia, terkenal dengan Tenun Ikat Inuh, tradisi Nyuncun Pahakh, dan hutan Repong Damar.",
    options: ["Kab. Pesisir Barat", "Kab. Pringsewu", "Kab. Way Kanan", "Kab. Pesawaran"],
    answerIndex: 0,
    fact: "Pesisir Barat merupakan kabupaten termuda di Provinsi Lampung yang mekar pada 2012 dengan tradisi Saibatin yang kuat.",
  },
  {
    id: "tw4",
    regionId: "tulang-bawang-barat",
    clue: "Beribu kota di Panaragan Jaya, dikenal lewat kompleks budaya Sesat Agung Bumi Gayow, Masjid Baitus Shobur (99 Cahaya), dan filosofi Nenemo.",
    options: ["Kab. Tulang Bawang Barat", "Kab. Lampung Utara", "Kab. Tanggamus", "Kota Bandar Lampung"],
    answerIndex: 0,
    fact: "Tubaba memadukan akar budaya Pepadun Megou Pak dengan arsitektur publik kontemporer.",
  },
  {
    id: "tw5",
    regionId: "way-kanan",
    clue: "Beribu kota di Blambangan Umpu, wilayah adat Buay Lima yang menjaga tradisi Gitar Klasik Lappung dan sastra tutur Adi-Adi.",
    options: ["Kab. Pesawaran", "Kab. Mesuji", "Kab. Way Kanan", "Kab. Lampung Tengah"],
    answerIndex: 2,
    fact: "Gitar Klasik Lappung dari Way Kanan ditetapkan sebagai WBTb Indonesia pada tahun 2023.",
  },
];

/* ============================================================
   Bank soal hasil pengembangan dari dataset LokaLampung.
   Soal dibuat bervariasi dari 73 entri budaya, 15 wilayah,
   dan kamus Bahasa Lampung; posisi jawaban benar divariasikan
   dan diacak lagi saat dimainkan.
   ============================================================ */

function pickDistractors<T>(pool: T[], correct: T, seed: number, count = 3): T[] {
  const out: T[] = [];
  let i = Math.abs(seed) % pool.length;
  while (out.length < count && pool.length > 1) {
    const cand = pool[i % pool.length];
    if (cand !== correct && !out.includes(cand)) out.push(cand);
    i += 7;
  }
  return out;
}

function withAnswerPosition(correct: string, distractors: string[], seed: number) {
  const pos = Math.abs(seed) % 4;
  const options = [...distractors];
  options.splice(pos, 0, correct);
  return { options, answerIndex: pos };
}

const CATEGORIES = [...new Set(CULTURE_ENTRIES.map((e) => e.category))];
const REGION_NAMES = REGIONS_15.map((r) => r.name);
const JURAI_OPTIONS = ["Pepadun", "Saibatin", "Pepadun & Saibatin", "Campuran"];
const LEVELS = ["mudah", "sedang", "sulit"] as const;

const generatedQuiz: QuizItem[] = [];
CULTURE_ENTRIES.forEach((entry, i) => {
  // Soal kategori
  {
    const d = pickDistractors(CATEGORIES, entry.category, i * 3 + 1);
    const { options, answerIndex } = withAnswerPosition(entry.category, d, i);
    generatedQuiz.push({
      id: `gq-kat-${entry.slug}`,
      level: LEVELS[i % 3],
      question: `"${entry.title}" termasuk dalam kategori warisan budaya...`,
      options,
      answerIndex,
      explanation: `${entry.title} dikategorikan sebagai ${entry.category}. ${entry.summary}`,
      sourceSlug: entry.slug,
    });
  }
  // Soal wilayah asal
  {
    const correct = entry.regionLabel;
    const d = pickDistractors(REGION_NAMES, correct, i * 5 + 2).filter((x) => x !== correct);
    if (d.length === 3) {
      const { options, answerIndex } = withAnswerPosition(correct, d, i + 1);
      generatedQuiz.push({
        id: `gq-wil-${entry.slug}`,
        level: LEVELS[(i + 1) % 3],
        question: `Warisan budaya "${entry.title}" berasal/terkait erat dengan wilayah...`,
        options,
        answerIndex,
        explanation: `${entry.title} terkait dengan ${correct}. ${entry.summary}`,
        sourceSlug: entry.slug,
      });
    }
  }
  // Soal jurai
  {
    const d = JURAI_OPTIONS.filter((j) => j !== entry.jurai);
    const { options, answerIndex } = withAnswerPosition(entry.jurai, d, i + 2);
    generatedQuiz.push({
      id: `gq-jur-${entry.slug}`,
      level: LEVELS[(i + 2) % 3],
      question: `Secara adat, "${entry.title}" berakar pada jurai...`,
      options,
      answerIndex,
      explanation: `${entry.title} berakar pada adat ${entry.jurai} di ${entry.regionLabel}.`,
      sourceSlug: entry.slug,
    });
  }
});

REGIONS_15.forEach((region, i) => {
  // Ibu kota
  {
    const capitals = REGIONS_15.map((r) => r.capital);
    const d = pickDistractors(capitals, region.capital, i * 4 + 3);
    const { options, answerIndex } = withAnswerPosition(region.capital, d, i + 3);
    generatedQuiz.push({
      id: `gq-ibu-${region.id}`,
      level: LEVELS[i % 3],
      question: `Ibu kota ${region.name} adalah...`,
      options,
      answerIndex,
      explanation: `${region.name} beribu kota di ${region.capital}. ${region.summary}`,
      sourceSlug: CULTURE_ENTRIES.find((e) => e.regionIds.includes(region.id))?.slug ?? "piil-pesenggiri",
    });
  }
  // Sorotan budaya wilayah
  const highlight = region.culturalHighlights[0];
  if (highlight) {
    const titles = CULTURE_ENTRIES.map((e) => e.title);
    const d = pickDistractors(titles, highlight, i * 6 + 4);
    const { options, answerIndex } = withAnswerPosition(highlight, d, i + 1);
    generatedQuiz.push({
      id: `gq-sor-${region.id}`,
      level: LEVELS[(i + 1) % 3],
      question: `Salah satu sorotan budaya ${region.name} adalah...`,
      options,
      answerIndex,
      explanation: `${region.name} dikenal antara lain lewat ${region.culturalHighlights.join(", ")}.`,
      sourceSlug: CULTURE_ENTRIES.find((e) => e.title === highlight)?.slug ?? "piil-pesenggiri",
    });
  }
});

KAMUS_DATA.forEach((word, i) => {
  const meanings = KAMUS_DATA.map((k) => k.indonesia);
  const d = pickDistractors(meanings, word.indonesia, i * 3 + 5);
  const { options, answerIndex } = withAnswerPosition(word.indonesia, d, i + 2);
  generatedQuiz.push({
    id: `gq-kamus-${word.id}`,
    level: LEVELS[(i + 2) % 3],
    question: `Dalam Bahasa Lampung, "${word.dialekA}" berarti...`,
    options,
    answerIndex,
    explanation: `"${word.dialekA}" (Dialek A) / "${word.dialekO}" (Dialek O) berarti ${word.indonesia}.`,
    sourceSlug: "kelabai-surat-aksara-lampung",
  });
});

export const QUIZ_BANK: QuizItem[] = [...QUIZ_MANUAL, ...generatedQuiz];

function maskTitle(text: string, title: string): string {
  let out = text;
  for (const part of title.split(/[\s&()/-]+/).filter((w) => w.length > 3)) {
    out = out.replace(new RegExp(part, "gi"), "•••");
  }
  return out;
}

const generatedTebak: TebakBudayaItem[] = CULTURE_ENTRIES.filter(
  (e) => e.imageType === "dokumentasi"
).map((entry) => ({
  id: `gt-${entry.slug}`,
  answer: entry.title,
  category: entry.category,
  region: entry.regionLabel,
  image: entry.image,
  clues: [
    `Warisan budaya ini termasuk kategori ${entry.category} dan berakar pada adat ${entry.jurai}.`,
    `Terkait erat dengan wilayah ${entry.regionLabel}.`,
    maskTitle(entry.summary, entry.title),
  ],
  explanation: entry.summary,
  sourceSlug: entry.slug,
}));

export const TEBAK_BUDAYA_BANK: TebakBudayaItem[] = [...TEBAK_MANUAL, ...generatedTebak];

const AKSARA_IDS = ["ka","ga","nga","pa","ba","ma","ta","da","na","ca","ja","nya","ya","a","la","ra","sa","wa","ha","gha"];
function syllabify(word: string): string[] | null {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  const out: string[] = [];
  let i = 0;
  while (i < w.length) {
    const three = w.slice(i, i + 3);
    const two = w.slice(i, i + 2);
    if (AKSARA_IDS.includes(three) && three.endsWith("a")) { out.push(three); i += 3; }
    else if (AKSARA_IDS.includes(two) && two.endsWith("a")) { out.push(two); i += 2; }
    else if (w[i] === "a") { out.push("a"); i += 1; }
    else return null;
  }
  return out.length >= 2 && out.length <= 5 ? out : null;
}

const generatedSusun: SusunAksaraItem[] = [];
for (const word of KAMUS_DATA) {
  for (const form of [word.dialekA, word.dialekO]) {
    const clean = form.split("/")[0].trim();
    if (clean.includes(" ")) continue;
    const syl = syllabify(clean);
    if (syl && !generatedSusun.some((g) => g.word === clean.toUpperCase())) {
      generatedSusun.push({
        id: `gs-${word.id}-${clean.toLowerCase()}`,
        word: syl.join("-").toUpperCase(),
        meaning: `${clean} (${word.indonesia})`,
        syllables: syl,
        hint: `Kosakata Bahasa Lampung untuk "${word.indonesia}", dimulai huruf "${syl[0]}"`,
      });
    }
  }
}


const SUSUN_TAMBAHAN: SusunAksaraItem[] = [
  ["KA-GA-NGA", "Aksara Lampung (huruf induk)", ["ka", "ga", "nga"]],
  ["NU-WA", "Nuwo (Rumah adat)", ["na", "wa"]],
  ["LA-MA-BA-NA", "Lamban (Rumah panggung adat)", ["la", "ma", "ba", "na"]],
  ["SA-KA-RA", "Sekura (Topeng pesta rakyat)", ["sa", "ka", "ra"]],
  ["BA-DA-NA", "Bedana (Tari pergaulan)", ["ba", "da", "na"]],
  ["MA-LA-TA-NGA", "Melinting (Tari tertua Lampung)", ["ma", "la", "ta", "nga"]],
  ["CA-NGA-TA", "Cangget (Tari adat Pepadun)", ["ca", "nga", "ta"]],
  ["GA-MA-LA-NA", "Gamolan (Alat musik bambu)", ["ga", "ma", "la", "na"]],
  ["TA-LA", "Talo (Gong adat)", ["ta", "la"]],
  ["PA-KA-NGA", "Pekhing (Bilah bambu gamolan)", ["pa", "ka", "nga"]],
  ["SA-RA-YA-TA", "Seruit (Sajian khas Lampung)", ["sa", "ra", "ya", "ta"]],
  ["TA-MA-PA-YA-KA", "Tempoyak (Fermentasi durian)", ["ta", "ma", "pa", "ya", "ka"]],
  ["KA-PA", "Kopi (Robusta Lampung Barat)", ["ka", "pa"]],
  ["DA-MA-RA", "Damar (Hasil hutan Krui)", ["da", "ma", "ra"]],
  ["YA-NA-HA", "Inuh (Tenun ikat Pesisir Barat)", ["ya", "na", "ha"]],
  ["MA-DA-WA-RA", "Maduaro (Sulam kain adat)", ["ma", "da", "wa", "ra"]],
  ["TA-PA-NGA", "Tuping (Topeng 12 wajah)", ["ta", "pa", "nga"]],
  ["NYA-MA-BA-YA", "Nyambai (Pertemuan muda-mudi adat)", ["nya", "ma", "ba", "ya"]],
  ["PA-YA-LA", "Piil (Harga diri)", ["pa", "ya", "la"]],
  ["PA-SA-NGA-GA-RA", "Pesenggiri (Falsafah hidup Lampung)", ["pa", "sa", "nga", "ga", "ra"]],
  ["RA-WA", "Ruwa (Dua, Sang Bumi Ruwa Jurai)", ["ra", "wa"]],
  ["JA-RA-YA", "Jurai (Garis adat)", ["ja", "ra", "ya"]],
  ["SA-KA-YA", "Sakai (Gotong royong)", ["sa", "ka", "ya"]],
  ["SA-MA-BA-YA-NA", "Sambayan (Tolong-menolong)", ["sa", "ma", "ba", "ya", "na"]],
  ["WA-YA", "Way (Air / sungai)", ["wa", "ya"]],
  ["LA-YA-WA", "Liwa (Ibu kota Lampung Barat)", ["la", "ya", "wa"]],
  ["KA-RA-YA", "Krui (Pesisir Barat)", ["ka", "ra", "ya"]],
  ["MA-SA-JA-YA", "Mesuji (Kabupaten di utara Lampung)", ["ma", "sa", "ja", "ya"]],
].map(([word, meaning, syllables], i) => ({
  id: `sa-t${i + 1}`,
  word: word as string,
  meaning: meaning as string,
  syllables: syllables as string[],
  hint: `Dimulai huruf "${(syllables as string[])[0]}", terdiri ${(syllables as string[]).length} huruf induk`,
}));


/* Kata dengan anak huruf: vokal i/u/e/o, diftong ai/au, penutup -r/-ng/-n/-h, pemati. */
const SUSUN_ANAK: SusunAksaraItem[] = [
  { id: "san-tapis", word: "TA-PIS", meaning: "Tapis (Kain adat bersulam emas)", syllables: ["ta", "pis"], hint: "pa + ulan i, ditutup sa + nengen", parts: [{ base: "ta", baca: "ta" }, { base: "pa", anak: ["ulan-i"], baca: "pi" }, { base: "sa", anak: ["nengen"], baca: "s" }] },
  { id: "san-siger", word: "SI-GER", meaning: "Siger (Mahkota adat)", syllables: ["si", "ger"], hint: "sa + ulan i, ga + bicek + rejunjung", parts: [{ base: "sa", anak: ["ulan-i"], baca: "si" }, { base: "ga", anak: ["bicek", "rejunjung"], baca: "ger" }] },
  { id: "san-nuwo", word: "NU-WO", meaning: "Nuwo (Rumah, Dialek O)", syllables: ["nu", "wo"], hint: "na + bitan u, wa + bitan o", parts: [{ base: "na", anak: ["bitan-u"], baca: "nu" }, { base: "wa", anak: ["bitan-o"], baca: "wo" }] },
  { id: "san-lamban", word: "LAM-BAN", meaning: "Lamban (Rumah, Dialek A)", syllables: ["lam", "ban"], hint: "ma + nengen, ba + datasan", parts: [{ base: "la", baca: "la" }, { base: "ma", anak: ["nengen"], baca: "m" }, { base: "ba", anak: ["datasan"], baca: "ban" }] },
  { id: "san-sekura", word: "SE-KU-RA", meaning: "Sekura (Topeng pesta rakyat)", syllables: ["se", "ku", "ra"], hint: "sa + bicek, ka + bitan u", parts: [{ base: "sa", anak: ["bicek"], baca: "se" }, { base: "ka", anak: ["bitan-u"], baca: "ku" }, { base: "ra", baca: "ra" }] },
  { id: "san-bedana", word: "BE-DA-NA", meaning: "Bedana (Tari pergaulan)", syllables: ["be", "da", "na"], hint: "ba + bicek di awal", parts: [{ base: "ba", anak: ["bicek"], baca: "be" }, { base: "da", baca: "da" }, { base: "na", baca: "na" }] },
  { id: "san-melinting", word: "ME-LIN-TING", meaning: "Melinting (Tari tertua Lampung)", syllables: ["me", "lin", "ting"], hint: "bicek, ulan i + datasan, ulan i + tekelubang", parts: [{ base: "ma", anak: ["bicek"], baca: "me" }, { base: "la", anak: ["ulan-i", "datasan"], baca: "lin" }, { base: "ta", anak: ["ulan-i", "tekelubang"], baca: "ting" }] },
  { id: "san-cangget", word: "CANG-GET", meaning: "Cangget (Tari adat Pepadun)", syllables: ["cang", "get"], hint: "ca + tekelubang, ga + bicek, ta + nengen", parts: [{ base: "ca", anak: ["tekelubang"], baca: "cang" }, { base: "ga", anak: ["bicek"], baca: "ge" }, { base: "ta", anak: ["nengen"], baca: "t" }] },
  { id: "san-gamolan", word: "GA-MO-LAN", meaning: "Gamolan (Alat musik bambu)", syllables: ["ga", "mo", "lan"], hint: "ma + bitan o, la + datasan", parts: [{ base: "ga", baca: "ga" }, { base: "ma", anak: ["bitan-o"], baca: "mo" }, { base: "la", anak: ["datasan"], baca: "lan" }] },
  { id: "san-kopi", word: "KO-PI", meaning: "Kopi (Robusta Lampung Barat)", syllables: ["ko", "pi"], hint: "ka + bitan o, pa + ulan i", parts: [{ base: "ka", anak: ["bitan-o"], baca: "ko" }, { base: "pa", anak: ["ulan-i"], baca: "pi" }] },
  { id: "san-damar", word: "DA-MAR", meaning: "Damar (Hasil hutan Krui)", syllables: ["da", "mar"], hint: "ma + rejunjung di akhir", parts: [{ base: "da", baca: "da" }, { base: "ma", anak: ["rejunjung"], baca: "mar" }] },
  { id: "san-inuh", word: "I-NUH", meaning: "Inuh (Tenun ikat Pesisir Barat)", syllables: ["i", "nuh"], hint: "a + ulan i, na + bitan u + keleniah", parts: [{ base: "a", anak: ["ulan-i"], baca: "i" }, { base: "na", anak: ["bitan-u", "keleniah"], baca: "nuh" }] },
  { id: "san-tuping", word: "TU-PING", meaning: "Tuping (Topeng 12 wajah)", syllables: ["tu", "ping"], hint: "ta + bitan u, pa + ulan i + tekelubang", parts: [{ base: "ta", anak: ["bitan-u"], baca: "tu" }, { base: "pa", anak: ["ulan-i", "tekelubang"], baca: "ping" }] },
  { id: "san-way", word: "WAY", meaning: "Way (Air / sungai)", syllables: ["way"], hint: "wa + tekelungai (diftong ai)", parts: [{ base: "wa", anak: ["tekelungai"], baca: "way" }] },
  { id: "san-sai", word: "SAI", meaning: "Sai (Satu)", syllables: ["sai"], hint: "sa + tekelungai", parts: [{ base: "sa", anak: ["tekelungai"], baca: "sai" }] },
  { id: "san-rua", word: "RU-A", meaning: "Rua (Dua, Dialek A)", syllables: ["ru", "a"], hint: "ra + bitan u", parts: [{ base: "ra", anak: ["bitan-u"], baca: "ru" }, { base: "a", baca: "a" }] },
  { id: "san-telu", word: "TE-LU", meaning: "Telu (Tiga, Dialek A)", syllables: ["te", "lu"], hint: "ta + bicek, la + bitan u", parts: [{ base: "ta", anak: ["bicek"], baca: "te" }, { base: "la", anak: ["bitan-u"], baca: "lu" }] },
  { id: "san-lima", word: "LI-MA", meaning: "Lima (Lima, Dialek A)", syllables: ["li", "ma"], hint: "la + ulan i", parts: [{ base: "la", anak: ["ulan-i"], baca: "li" }, { base: "ma", baca: "ma" }] },
  { id: "san-limo", word: "LI-MO", meaning: "Limo (Lima, Dialek O)", syllables: ["li", "mo"], hint: "la + ulan i, ma + bitan o", parts: [{ base: "la", anak: ["ulan-i"], baca: "li" }, { base: "ma", anak: ["bitan-o"], baca: "mo" }] },
  { id: "san-balak", word: "BA-LAK", meaning: "Balak (Besar)", syllables: ["ba", "lak"], hint: "ka + nengen di akhir", parts: [{ base: "ba", baca: "ba" }, { base: "la", baca: "la" }, { base: "ka", anak: ["nengen"], baca: "k" }] },
  { id: "san-lunik", word: "LU-NIK", meaning: "Lunik (Kecil)", syllables: ["lu", "nik"], hint: "la + bitan u, na + ulan i, ka + nengen", parts: [{ base: "la", anak: ["bitan-u"], baca: "lu" }, { base: "na", anak: ["ulan-i"], baca: "ni" }, { base: "ka", anak: ["nengen"], baca: "k" }] },
  { id: "san-mengan", word: "MENG-AN", meaning: "Mengan (Makan)", syllables: ["meng", "an"], hint: "ma + bicek + tekelubang, a + datasan", parts: [{ base: "ma", anak: ["bicek", "tekelubang"], baca: "meng" }, { base: "a", anak: ["datasan"], baca: "an" }] },
  { id: "san-nginum", word: "NGI-NUM", meaning: "Nginum (Minum)", syllables: ["ngi", "num"], hint: "nga + ulan i, na + bitan u, ma + nengen", parts: [{ base: "nga", anak: ["ulan-i"], baca: "ngi" }, { base: "na", anak: ["bitan-u"], baca: "nu" }, { base: "ma", anak: ["nengen"], baca: "m" }] },
  { id: "san-lapah", word: "LA-PAH", meaning: "Lapah (Pergi)", syllables: ["la", "pah"], hint: "pa + keleniah di akhir", parts: [{ base: "la", baca: "la" }, { base: "pa", anak: ["keleniah"], baca: "pah" }] },
  { id: "san-mulang", word: "MU-LANG", meaning: "Mulang (Pulang)", syllables: ["mu", "lang"], hint: "ma + bitan u, la + tekelubang", parts: [{ base: "ma", anak: ["bitan-u"], baca: "mu" }, { base: "la", anak: ["tekelubang"], baca: "lang" }] },
  { id: "san-tabik", word: "TA-BIK", meaning: "Tabik (Permisi / salam)", syllables: ["ta", "bik"], hint: "ba + ulan i, ka + nengen", parts: [{ base: "ta", baca: "ta" }, { base: "ba", anak: ["ulan-i"], baca: "bi" }, { base: "ka", anak: ["nengen"], baca: "k" }] },
  { id: "san-pun", word: "PUN", meaning: "Pun (Sapaan hormat, Tabik pun)", syllables: ["pun"], hint: "pa + bitan u + datasan", parts: [{ base: "pa", anak: ["bitan-u", "datasan"], baca: "pun" }] },
  { id: "san-helau", word: "HE-LAU", meaning: "Helau (Baik / indah)", syllables: ["he", "lau"], hint: "ha + bicek, la + tekelungau (diftong au)", parts: [{ base: "ha", anak: ["bicek"], baca: "he" }, { base: "la", anak: ["tekelungau"], baca: "lau" }] },
  { id: "san-wawai", word: "WA-WAI", meaning: "Wawai (Baik / indah)", syllables: ["wa", "wai"], hint: "wa + tekelungai di akhir", parts: [{ base: "wa", baca: "wa" }, { base: "wa", anak: ["tekelungai"], baca: "wai" }] },
  { id: "san-gham", word: "GHAM", meaning: "Gham (Kita, Dialek O)", syllables: ["gham"], hint: "gha, lalu ma + nengen", parts: [{ base: "gha", baca: "gha" }, { base: "ma", anak: ["nengen"], baca: "m" }] },
  { id: "san-nyak", word: "NYAK", meaning: "Nyak (Saya / aku)", syllables: ["nyak"], hint: "nya, lalu ka + nengen", parts: [{ base: "nya", baca: "nya" }, { base: "ka", anak: ["nengen"], baca: "k" }] },
  { id: "san-niku", word: "NI-KU", meaning: "Niku (Kamu, Dialek A)", syllables: ["ni", "ku"], hint: "na + ulan i, ka + bitan u", parts: [{ base: "na", anak: ["ulan-i"], baca: "ni" }, { base: "ka", anak: ["bitan-u"], baca: "ku" }] },
  { id: "san-lawok", word: "LA-WOK", meaning: "Lawok (Laut / pantai)", syllables: ["la", "wok"], hint: "wa + bitan o, ka + nengen", parts: [{ base: "la", baca: "la" }, { base: "wa", anak: ["bitan-o"], baca: "wo" }, { base: "ka", anak: ["nengen"], baca: "k" }] },
  { id: "san-gunung", word: "GU-NUNG", meaning: "Gunung (Gunung)", syllables: ["gu", "nung"], hint: "ga + bitan u, na + bitan u + tekelubang", parts: [{ base: "ga", anak: ["bitan-u"], baca: "gu" }, { base: "na", anak: ["bitan-u", "tekelubang"], baca: "nung" }] },
  { id: "san-piil", word: "PI-IL", meaning: "Piil (Harga diri)", syllables: ["pi", "il"], hint: "pa + ulan i, a + ulan i, la + nengen", parts: [{ base: "pa", anak: ["ulan-i"], baca: "pi" }, { base: "a", anak: ["ulan-i"], baca: "i" }, { base: "la", anak: ["nengen"], baca: "l" }] },
];

export const SUSUN_AKSARA_BANK: SusunAksaraItem[] = [...SUSUN_ANAK, ...SUSUN_MANUAL, ...SUSUN_TAMBAHAN, ...generatedSusun];

export const PASANG_KATA_BANK = [
  ...PASANG_MANUAL,
  ...KAMUS_DATA.map((k) => ({ id: `pk-${k.id}`, lampung: k.dialekA, indo: k.indonesia })),
];

export const PUZZLE_IMAGES = [
  ...PUZZLE_MANUAL,
  ...CULTURE_ENTRIES.filter((e) => e.imageType === "dokumentasi")
    .slice(0, 30)
    .map((e) => ({ id: `pz-${e.slug}`, title: e.title, image: e.image, region: e.regionLabel })),
];

const generatedWilayah = REGIONS_15.flatMap((region, i) => {
  const d = pickDistractors(REGION_NAMES, region.name, i * 5 + 1);
  const a = withAnswerPosition(region.name, d, i);
  const d2 = pickDistractors(REGION_NAMES, region.name, i * 7 + 2);
  const b = withAnswerPosition(region.name, d2, i + 2);
  return [
    {
      id: `gw-ibu-${region.id}`,
      regionId: region.id,
      clue: `Wilayah ini beribu kota di ${region.capital}, berjurai ${region.jurai}, dan berbahasa ${region.dialect}.`,
      options: a.options,
      answerIndex: a.answerIndex,
      fact: region.summary,
    },
    {
      id: `gw-sor-${region.id}`,
      regionId: region.id,
      clue: `Wilayah ini dikenal lewat ${region.culturalHighlights.slice(0, 3).join(", ")}.`,
      options: b.options,
      answerIndex: b.answerIndex,
      fact: region.summary,
    },
  ];
});

export const TEBAK_WILAYAH_BANK = [...WILAYAH_MANUAL, ...generatedWilayah];
