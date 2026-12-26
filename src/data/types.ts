export type JuraiType = "Pepadun" | "Saibatin" | "Pepadun & Saibatin" | "Campuran";

export type CultureCategory =
  | "Adat Istiadat"
  | "Sejarah dan Asal-Usul"
  | "Rumah Adat dan Arsitektur"
  | "Pakaian Adat dan Kain Tradisional"
  | "Tarian Tradisional"
  | "Musik dan Alat Musik"
  | "Kuliner Khas"
  | "Bahasa Lampung"
  | "Aksara Lampung"
  | "Tradisi dan Upacara Adat"
  | "Cerita Rakyat dan Legenda"
  | "Kerajinan Tradisional"
  | "Senjata Tradisional"
  | "Permainan Tradisional"
  | "Seni Pertunjukan"
  | "Tokoh dan Warisan Budaya"
  | "Situs Sejarah dan Tempat Budaya";

export const ALL_CULTURE_CATEGORIES: CultureCategory[] = [
  "Adat Istiadat",
  "Sejarah dan Asal-Usul",
  "Rumah Adat dan Arsitektur",
  "Pakaian Adat dan Kain Tradisional",
  "Tarian Tradisional",
  "Musik dan Alat Musik",
  "Kuliner Khas",
  "Bahasa Lampung",
  "Aksara Lampung",
  "Tradisi dan Upacara Adat",
  "Cerita Rakyat dan Legenda",
  "Kerajinan Tradisional",
  "Senjata Tradisional",
  "Permainan Tradisional",
  "Seni Pertunjukan",
  "Tokoh dan Warisan Budaya",
  "Situs Sejarah dan Tempat Budaya",
];

export interface DataSourceRef {
  id: string;
  title: string;
  institution: string;
  year?: string;
  url: string;
  note?: string;
}

export interface RegionProfile {
  id: string;
  name: string;
  type: "Kabupaten" | "Kota";
  capital: string;
  jurai: "Pepadun" | "Saibatin" | "Campuran";
  dialect: string;
  lat: number;
  lng: number;
  /** Koordinat poligon sederhana untuk visualisasi zona administratif di Leaflet */
  polygon: [number, number][];
  summary: string;
  culturalHighlights: string[];
  verificationNote?: string;
}

export interface CultureEntry {
  slug: string;
  title: string;
  category: CultureCategory;
  jurai: JuraiType;
  regionIds: string[];
  regionLabel: string;
  wbtbStatus?: string;
  featured?: boolean;
  summary: string;
  description: string;
  history: string;
  philosophy: string;
  functionUse: string;
  characteristics: string[];
  image: string;
  imageAlt: string;
  imageType: "dokumentasi" | "ilustrasi-ai";
  imageCaption: string;
  sourceIds: string[];
  verificationStatus: "Terverifikasi" | "Perlu Verifikasi Lanjutan";
  updatedAt: string;
  relatedSlugs: string[];
  video?: { youtubeId: string; title: string; channel: string };
}

export type EvidenceKind = "a" | "t" | "l" | "h";

export interface SejarahChapter {
  id: string;
  short: string;
  range: string;
  title: string;
  sites: string[];
  image: string;
  imageAlt: string;
  imageType: "dokumentasi" | "ilustrasi-ai";
  body: { kind: EvidenceKind; text: string }[];
  sourceIds: string[];
  relatedRegionId?: string;
}

export interface AksaraChar {
  id: string;
  urutan: number;
  latin: string;
  kunciFont: string;
  tileWebp: string;
  tilePng: string;
  photoWebp: string;
  photoJpg: string;
  status: string;
}

export interface AnakSurat {
  id: string;
  nama: string;
  fungsi: string;
  contohBaca: string;
  kunciFont: string;
  urutanTombolPadaKa: string;
  tileWebp: string;
  tilePng: string;
}

export interface KamusEntry {
  id: string;
  indonesia: string;
  dialekA: string;
  dialekO: string;
  category: string;
  exampleSentence?: string;
}

export interface ExplorerPath {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  slugs: string[];
}
