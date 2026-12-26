import { SejarahChapter } from "./types";

export const EVIDENCE_LABELS = {
  a: "Temuan arkeologis",
  t: "Bukti tertulis",
  l: "Tradisi lisan",
  h: "Penafsiran",
} as const;

export const SEJARAH_CHAPTERS: SejarahChapter[] = [
  {
    id: "megalitik",
    short: "Megalitik",
    range: "Masa prasejarah",
    title: "Batu-batu yang bertahan di dataran tinggi",
    sites: ["Batu Brak", "Telaga Mukmin", "Batu Bedil", "Pugung Raharjo"],
    image: "/assets/photos/batu-brak.webp",
    imageAlt: "Situs Megalitik Batu Brak dan Batu Kayangan di Hanibung, Kabupaten Lampung Barat",
    imageType: "dokumentasi",
    body: [
      {
        kind: "a",
        text: "Penelitian arkeologi di Lampung Barat mencatat sejumlah situs megalitik penting, antara lain Batu Brak, Batu Jagur, Telaga Mukmin, Batu Kepapang, Batu Tameng, Batu Jaya, dan Batu Bertulis Belalau.",
      },
      {
        kind: "a",
        text: "Di Kabupaten Tanggamus, situs Batu Bedil memuat menhir, dolmen, batu gajah, dan batu kerbau, serta satu batu bertulis yang oleh sumber kajian diperkirakan berasal dari sekitar abad ke-10 M. Di Lampung Timur, kompleks Taman Purbakala Pugung Raharjo juga menunjukkan tradisi punden berundak.",
      },
      {
        kind: "h",
        text: "Sumber rujukan yang digunakan belum menguraikan penanggalan karbon tiap situs secara rinci, sehingga tarikh pasti tidak dicantumkan secara sepihak. Lokasi Batu Bedil dicatat berada di Tanggamus oleh detikSumbagsel dan BRIN; sementara Tirto sempat menyebut Lampung Selatan—kami mengikuti dua sumber pertama.",
      },
    ],
    sourceIds: ["siska_2017", "detik_batu_bedil", "brin_purbawidya", "tirto_tulang_bawang"],
    relatedRegionId: "lampung-barat",
  },
  {
    id: "tulang-bawang-sriwijaya",
    short: "Tulang Bawang & Sriwijaya",
    range: "Abad ke-4 hingga ke-10 M",
    title: "Tulang Bawang, Sriwijaya, dan jalur maritim",
    sites: ["Palas Pasemah", "Batu Bedil", "Way Tulang Bawang"],
    image: "/assets/photos/menara-siger.webp",
    imageAlt: "Menara Siger di Selat Sunda, jalur maritim bersejarah Lampung",
    imageType: "dokumentasi",
    body: [
      {
        kind: "h",
        text: "Nama Tulang Bawang kerap dikaitkan dengan catatan asing: peziarah Fa-Hien (abad ke-4) menurut laman Pemkab Tulang Bawang yang dikutip Tirto, catatan hubungan dengan Tiongkok akhir abad ke-5, serta nama 'Tolang Pohwang' pada abad ke-7. Pengaitan tersebut merupakan penafsiran sejarawan.",
      },
      {
        kind: "h",
        text: "Letak pusat Tulang Bawang masih diperdebatkan: Naarding menduga di hulu Way Tulang Bawang antara Menggala dan Pagardewa, sedangkan Damais menyebut kemungkinan berada di Umbul Bawang (kini di wilayah Lampung Barat).",
      },
      {
        kind: "t",
        text: "Prasasti Palas Pasemah (Lampung Selatan), Batu Bedil (Tanggamus), dan Batu Berak (Lampung Barat) disebut kajian BRIN sebagai bukti tertulis keterhubungan wilayah Lampung dengan jejaring kekuasaan Sriwijaya dan Majapahit.",
      },
    ],
    sourceIds: ["tirto_tulang_bawang", "brin_purbawidya"],
    relatedRegionId: "tulang-bawang",
  },
  {
    id: "hujung-langit-sekala-brak",
    short: "Hujung Langit & Sekala Brak",
    range: "997 M dan abad ke-13–16 M",
    title: "Prasasti Hujung Langit dan Kepaksian Sekala Brak",
    sites: ["Gunung Pesagi", "Danau Ranau", "Sukau"],
    image: "/assets/photos/sekura-lampung.webp",
    imageAlt: "Perayaan Budaya Sekura dengan topeng kayu tradisional di kawasan Sekala Brak, Lampung Barat",
    imageType: "dokumentasi",
    body: [
      {
        kind: "t",
        text: "Prasasti Hujung Langit bertarikh 919 Saka (997 M) merupakan bukti tertulis independen tertua dari kawasan ini. Menurut ringkasan BPSDM Jambi, batu itu ditemukan di Hanakau, Sukau, Lampung Barat; sumber lain menyebut Bunuk Tenuar, Liwa, sehingga lokasi persisnya dicatat sebagai perbedaan sumber.",
      },
      {
        kind: "l",
        text: "Kisah Sekala Brak di lereng Gunung Pesagi dan sekitar Danau Ranau sebagian besar diwariskan melalui tambo dan tradisi lisan. Tahun berdirinya berbeda antarversi: satu catatan menyebut abad ke-3, sementara kajian lain mengaitkan pembentukan Paksi Pak dengan abad ke-13 hingga ke-16.",
      },
      {
        kind: "h",
        text: "Kajian BRIN menyebut Sekala Brak sebagai persekutuan adat sejak abad ke-13 dengan empat kepaksian (Paksi Pak): Buay Nyerupa, Buay Belunguh, Buay Bejalan Diway, dan Buay Pernong.",
      },
    ],
    sourceIds: ["damais_1962", "bpsdm_sekala", "brin_purbawidya"],
    relatedRegionId: "lampung-barat",
  },
  {
    id: "banten-islam",
    short: "Banten & Islam",
    range: "Abad ke-16 M",
    title: "Kesultanan Banten dan piagam dalung",
    sites: ["Banten", "Sukung", "Kalianda"],
    image: "/assets/photos/kain-tapis.webp",
    imageAlt: "Kain Tapis Lampung bersulam benang emas warisan peradaban pesisir dan pedalaman",
    imageType: "dokumentasi",
    body: [
      {
        kind: "h",
        text: "Sejarah regional mencatat pengaruh Kesultanan Banten di Lampung pada abad ke-16 sebagai fase penting penyebaran Islam dan tata niaga lada di pesisir selatan Sumatera.",
      },
      {
        kind: "t",
        text: "Kajian BRIN membahas dalung, yakni piagam perjanjian tembaga antara Sultan Banten dan para pemimpin adat Lampung, serta piagam peninggalan Banten yang ditemukan di Lampung (Humme, 1884) yang ditujukan kepada para punggawa di Sukung.",
      },
    ],
    sourceIds: ["brin_purbawidya"],
    relatedRegionId: "lampung-selatan",
  },
  {
    id: "kolonisasi-1905",
    short: "Kolonisasi",
    range: "1905 hingga 1930-an",
    title: "Kolonisasi Gedong Tataan dan pergeseran demografi",
    sites: ["Gedong Tataan", "Telukbetung", "Metro"],
    image: "/assets/photos/museum-transmigrasi.webp",
    imageAlt: "Anjungan Museum Ketransmigrasian Lampung di Gedong Tataan, Kabupaten Pesawaran",
    imageType: "dokumentasi",
    body: [
      {
        kind: "t",
        text: "Pada November 1905, migrasi terorganisir dimulai di Gedong Tataan (kini Kab. Pesawaran) dengan rombongan dari Kedu, Jawa Tengah. Kajian Fujita (2009) mencatat Lampung sebagai lokasi kolonisasi pertama yang dibimbing langsung pemerintah kolonial Belanda.",
      },
      {
        kind: "h",
        text: "Jumlah rombongan pertama berbeda antarsumber: abstrak Fujita menyebut 200 kepala keluarga, sedangkan Kementerian Transmigrasi dan kajian lain menyebut 155 keluarga. Kedua angka dicatat secara transparan sebagai perbedaan data.",
      },
      {
        kind: "h",
        text: "Sudarno (2018) menilai praktik kolonisasi tersebut turut dimanfaatkan untuk memenuhi kebutuhan tenaga kerja perkebunan lada dan karet di luar Jawa sejak kenaikan harga komoditas tahun 1920-an.",
      },
    ],
    sourceIds: ["fujita_2009", "kementrans", "sudarno_2018", "anri_2018"],
    relatedRegionId: "pesawaran",
  },
  {
    id: "provinsi-1964",
    short: "Provinsi Lampung",
    range: "1964 hingga kini",
    title: "Lahirnya Provinsi Lampung dan 15 wilayah modern",
    sites: ["Tanjungkarang", "Telukbetung", "Bakauheni"],
    image: "/assets/photos/tari-sigeh-penguten.webp",
    imageAlt: "Penari Sigeh Penguten sebagai simbol persatuan budaya Lampung modern",
    imageType: "dokumentasi",
    body: [
      {
        kind: "t",
        text: "Daerah Tingkat I Lampung dibentuk melalui Peraturan Pemerintah Pengganti Undang-Undang No. 3 Tahun 1964 yang kemudian ditetapkan menjadi Undang-Undang No. 14 Tahun 1964, memisahkan Karesidenan Lampung dari Provinsi Sumatera Selatan dengan ibu kota Tanjungkarang-Telukbetung (kini Bandar Lampung).",
      },
      {
        kind: "h",
        text: "Tanggal 18 Maret 1964 diperingati secara resmi sebagai Hari Jadi Provinsi Lampung menurut catatan DPRD Lampung, sementara Perda Provinsi Lampung No. 5 Tahun 2006 mencatat tanggal PERPU 13 Februari 1964. Keduanya ditampilkan untuk keakuratan hukum dan sejarah.",
      },
      {
        kind: "h",
        text: "Kini Provinsi Lampung terdiri atas 13 kabupaten dan 2 kota dengan semboyan Sang Bumi Ruwa Jurai yang memayungi keragaman adat Pepadun, Saibatin, dan masyarakat multietnis.",
      },
    ],
    sourceIds: ["uu_14_1964", "perda_hari_jadi", "dprd_lampung", "lampungprov_portal"],
    relatedRegionId: "bandar-lampung",
  },
];
