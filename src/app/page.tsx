import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, MapPin, ScrollText, Sparkles } from "lucide-react";
import { CULTURE_ENTRIES, EXPLORER_PATHS } from "@/data/cultures";
import { REGIONS_15 } from "@/data/regions";
import { CultureImage } from "@/components/CultureImage";
import { LanjutkanMenjelajah } from "@/components/LanjutkanMenjelajah";
import { ParallaxLayer, Reveal } from "@/components/MotionPrimitives";
import {
  HeroSearchBar,
  HomeDualInteractiveWidget,
  TanyaLokaHomeSection,
} from "@/components/HomeInteractive";

export default function HomePage() {
  const pepadunRegions = REGIONS_15.filter((r) => r.jurai === "Pepadun");
  const saibatinRegions = REGIONS_15.filter((r) => r.jurai === "Saibatin");
  const mixedRegions = REGIONS_15.filter((r) => r.jurai === "Campuran");

  // Budaya Hari Ini deterministik berdasarkan tanggal hari ini
  const dayOfYear = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const budayaHariIni = CULTURE_ENTRIES[dayOfYear % CULTURE_ENTRIES.length];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[88svh] md:min-h-[94svh] flex items-end bg-tapisDeep text-white overflow-hidden">
        <img
          src="/assets/siger.webp"
          alt="Menara Siger di Bakauheni Lampung Selatan saat senja menghadap Selat Sunda"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-[62%_42%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(43,12,16,0.94) 0%, rgba(43,12,16,0.78) 48%, rgba(43,12,16,0.34) 100%), linear-gradient(0deg, rgba(43,12,16,0.96) 0%, rgba(43,12,16,0.4) 38%, transparent 70%)",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none opacity-75"
          style={{
            backgroundImage: "var(--tx-lattice)",
            backgroundSize: "56px 56px",
            WebkitMaskImage: "linear-gradient(90deg, #000 0%, transparent 58%)",
            maskImage: "linear-gradient(90deg, #000 0%, transparent 58%)",
          }}
          aria-hidden="true"
        />

        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 md:pt-28 md:pb-12 relative z-10">
          <div className="grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <p className="hero-in flex items-center gap-3 text-xs sm:text-sm font-semibold text-tapisGoldSoft" style={{ ["--i" as string]: 0 }}>
                <span className="w-8 h-px bg-tapisGold" />
                Sang Bumi Ruwa Jurai • Provinsi Lampung
              </p>
              <h1
                className="hero-in font-serif text-[2.45rem] sm:text-5xl md:text-6xl lg:text-[4.8rem] leading-[1.04] tracking-tight mt-3 text-white"
                style={{ ["--i" as string]: 1 }}
              >
                Mengenal Lampung, Merawat Warisan, Menjaga Cerita.
              </h1>
              <p
                className="hero-in mt-4 text-sm sm:text-lg text-white/85 max-w-xl leading-relaxed"
                style={{ ["--i" as string]: 2 }}
              >
                Dokumentasi budaya di 15 kabupaten/kota, linimasa sejarah berbasis bukti, aksara Ka-Ga-Nga, hingga dunia interaktif 3D dalam satu ruang belajar terbuka.
              </p>
              <div className="hero-in flex flex-wrap gap-3 mt-5 sm:mt-7" style={{ ["--i" as string]: 3 }}>
                <Link href="/budaya" className="btn-gold">
                  Jelajahi Budaya <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/sejarah" className="btn-line-light">
                  <ScrollText className="w-4 h-4" /> Telusuri Sejarah
                </Link>
              </div>
              <div className="hero-in" style={{ ["--i" as string]: 4 }}>
                <HeroSearchBar />
              </div>
            </div>

            {/* Kolase Foto Hero (Desktop) */}
            <div className="hidden md:block md:col-span-5 hero-in" style={{ ["--i" as string]: 3 }}>
              <div className="relative h-[380px] lg:h-[430px]">
                <Link
                  href="/budaya/tari-sigeh-penguten"
                  className="group absolute right-0 top-0 w-[64%] h-[54%] rounded-xl overflow-hidden border border-tapisGold/35 shadow-2xl z-10"
                >
                  <img
                    src="/assets/photos/tari-sigeh-penguten.webp"
                    alt="Penari Tari Sigeh Penguten"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-tapisDeep/95 via-tapisDeep/65 to-transparent text-xs font-semibold">
                    Tari Sigeh Penguten
                  </span>
                </Link>
                <Link
                  href="/budaya/kain-tapis-lampung"
                  className="group absolute left-0 bottom-0 w-[62%] h-[46%] rounded-xl overflow-hidden border border-tapisGold/35 shadow-2xl z-20"
                >
                  <img
                    src="/assets/photos/kain-tapis.webp"
                    alt="Kain Tapis Lampung bersulam benang emas"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-tapisDeep/95 via-tapisDeep/65 to-transparent text-xs font-semibold">
                    Kain Tapis Lampung
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Editorial Stats Strip (tanpa kartu kaca seragam) */}
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 mt-8 md:mt-11 pt-6 border-t border-tapisGold/30">
            <div>
              <dt className="text-xs text-white/75">Entri Budaya Terverifikasi</dt>
              <dd className="font-serif text-3xl sm:text-4xl text-tapisGoldSoft leading-none mt-1">
                {CULTURE_ENTRIES.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/75">Kabupaten &amp; Kota</dt>
              <dd className="font-serif text-3xl sm:text-4xl text-white leading-none mt-1">
                {REGIONS_15.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/75">Huruf Induk Ka-Ga-Nga</dt>
              <dd className="font-serif text-3xl sm:text-4xl text-tapisGoldSoft leading-none mt-1">
                20
              </dd>
            </div>
            <div>
              <dt className="text-xs text-white/75">Gim Edukasi Aktif</dt>
              <dd className="font-serif text-3xl sm:text-4xl text-terracottaBright leading-none mt-1">
                6
              </dd>
            </div>
          </dl>
        </div>
        <div className="tx-band-gold absolute bottom-0 inset-x-0 z-10" aria-hidden="true" />
      </section>
      <LanjutkanMenjelajah />

      {/* 2. PENGANTAR LAMPUNG */}
      <section id="pengantar-lampung" className="bg-ivory py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 order-2 lg:order-1">
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Sang Bumi Ruwa Jurai
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl leading-tight text-tapisDeep mt-2">
              Satu provinsi, dua garis adat, ribuan cerita yang masih dijalani.
            </h2>
            <p className="mt-5 text-base sm:text-lg text-gray-700 leading-relaxed max-w-xl">
              Lampung dikenal sebagai <em>Sang Bumi Ruwa Jurai</em>, tanah dua keturunan adat: masyarakat <strong>Pepadun</strong> di pedalaman dan <strong>Saibatin</strong> di pesisir. Keduanya hidup berdampingan dalam bahasa, busana, upacara, dan tata cara memuliakan tamu.
            </p>
            <p className="mt-4 text-gray-600 leading-relaxed max-w-xl">
              LokaLampung mendokumentasikan warisan itu dari seluruh 15 kabupaten/kota dengan rujukan sumber yang transparan agar mudah dipelajari siapa saja.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                href="/budaya"
                className="px-6 py-3 rounded-xl bg-tapisDeep text-white font-bold text-sm hover:bg-tapisMaroon transition-colors min-h-[46px] inline-flex items-center"
              >
                Buka Ensiklopedia
              </Link>
              <Link
                href="/belajar"
                className="px-6 py-3 rounded-xl border border-tapisDeep/30 text-tapisDeep font-bold text-sm hover:border-tapisDeep transition-colors min-h-[46px] inline-flex items-center"
              >
                Belajar Aksara
              </Link>
            </div>
          </Reveal>

          <Reveal variant="mask" delayMs={120} className="lg:col-span-6 order-1 lg:order-2">
            <ParallaxLayer speed={-0.04}>
              <figure>
                <div className="rounded-xl overflow-hidden aspect-[4/3] sm:aspect-[5/4] shadow-lg border border-tapisDeep/10">
                  <CultureImage
                    src="/assets/photos/kain-tapis.webp"
                    alt="Kain Tapis Lampung dengan sulaman benang emas"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-gray-600">
                  Kain Tapis: tenun kapas bersulam benang emas, Warisan Budaya Takbenda Indonesia (2013).
                </figcaption>
              </figure>
            </ParallaxLayer>
          </Reveal>
        </div>
      </section>

      {/* 3. RUWA JURAI: PEPADUN & SAIBATIN */}
      <section className="bg-ivory pb-20 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-4xl sm:text-5xl leading-tight text-tapisDeep max-w-3xl">
            Ruwa Jurai, dua garis adat dalam satu falsafah.
          </h2>
          <p className="mt-3 text-gray-700 max-w-xl leading-relaxed">
            Keduanya berpegang pada falsafah <em>Piil Pesenggiri</em> dengan dialek, struktur kepemimpinan, dan tata upacara yang khas.
          </p>

          <div className="grid lg:grid-cols-2 gap-6 mt-8 items-stretch">
            <Reveal className="h-full">
              <article className="h-full bg-white border border-tapisDeep/15 border-t-[6px] border-t-tapisMaroon rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-tapisMaroon/10 text-tapisMaroon text-xs font-bold">
                    Adat Pedalaman • Dialek O (Nyow)
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-tapisDeep mt-3">Lampung Pepadun</h3>
                  <p className="mt-3 text-gray-700 leading-relaxed">
                    Berkembang di wilayah pedalaman seperti Lampung Tengah, Lampung Utara, Tulang Bawang, dan Way Kanan. Mengenal sistem pengangkatan penyimbang adat melalui musyawarah terbuka upacara <em>Cakak Pepadun</em> di balai adat <em>Nuwo Sesat</em>.
                  </p>
                  <p className="mt-4 text-xs font-bold text-tapisMaroon uppercase tracking-wide">
                    {pepadunRegions.length} wilayah dominan
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {pepadunRegions.map((r) => (
                      <Link
                        key={r.id}
                        href={`/peta?wilayah=${r.id}`}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full border border-tapisMaroon/25 text-tapisDeep hover:bg-tapisGoldSoft/30 transition-colors"
                      >
                        {r.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <Link
                  href="/budaya?jurai=Pepadun"
                  className="mt-7 self-start px-5 py-3 rounded-xl bg-tapisDeep text-white text-sm font-bold hover:bg-tapisMaroon transition-colors"
                >
                  Lihat Budaya Pepadun
                </Link>
              </article>
            </Reveal>

            <Reveal delayMs={80} className="h-full">
              <article className="h-full saibatin-surface text-white border-t-[6px] border-t-[#CBD5E1] rounded-xl p-6 sm:p-8 shadow-md flex flex-col justify-between">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#E2E8F0] text-xs font-bold">
                    Adat Pesisir • Dialek A (Api)
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl mt-3">Lampung Saibatin</h3>
                  <p className="mt-3 text-white/85 leading-relaxed">
                    Tersebar di pesisir Lampung Selatan, Pesawaran, Tanggamus, Lampung Barat, hingga Pesisir Barat. Berkarakter aristokratik dengan kepemimpinan adat turun-temurun yang dikenal sebagai <em>Paksi</em> atau <em>Saibatin</em>.
                  </p>
                  <p className="mt-4 text-xs font-bold text-[#CBD5E1] uppercase tracking-wide">
                    {saibatinRegions.length} wilayah dominan
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {saibatinRegions.map((r) => (
                      <Link
                        key={r.id}
                        href={`/peta?wilayah=${r.id}`}
                        className="text-xs font-semibold px-3 py-1.5 rounded-full border border-white/25 text-white hover:bg-white/15 transition-colors"
                      >
                        {r.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <Link
                  href="/budaya?jurai=Saibatin"
                  className="mt-7 self-start px-5 py-3 rounded-xl bg-ivory text-tapisDeep text-sm font-extrabold hover:bg-white transition-colors"
                >
                  Lihat Budaya Saibatin
                </Link>
              </article>
            </Reveal>
          </div>
          <p className="mt-5 text-xs sm:text-sm text-gray-600 leading-relaxed">
            Wilayah pertemuan multietnis &amp; campuran Pepadun–Saibatin:{" "}
            {mixedRegions.map((r, i) => (
              <span key={r.id}>
                <Link href={`/peta?wilayah=${r.id}`} className="font-semibold text-tapisMaroon hover:underline">
                  {r.name}
                </Link>
                {i < mixedRegions.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* 4. BUDAYA UNGGULAN (BENTO GRID) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Sorotan Kurasi
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-tapisDeep mt-1">
              Budaya Unggulan Lampung
            </h2>
          </div>
          <Link
            href="/budaya"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-tapisDeep text-white text-xs font-bold hover:bg-tapisMaroon transition-colors self-start sm:self-auto"
          >
            <span>Buka Semua {CULTURE_ENTRIES.length} Entri</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <Link
            href="/budaya/tari-sigeh-penguten"
            className="group relative md:col-span-6 md:row-span-2 rounded-xl overflow-hidden min-h-[300px] md:min-h-[420px] bg-tapisDeep text-white"
          >
            <img
              src="/assets/photos/tari-sigeh-penguten.webp"
              alt="Penari Sigeh Penguten bermahkota Siger"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-tapisDeep via-tapisDeep/55 to-tapisDeep/10" />
            <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8">
              <span className="inline-block self-start px-2.5 py-0.5 rounded bg-tapisDeep/80 text-[11px] font-bold text-tapisGoldSoft">
                WBTb 2014 • Tarian Tradisional
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl mt-2">Tari Sigeh Penguten</h3>
              <p className="text-sm text-white/90 mt-1.5 max-w-md">
                Tarian penyambutan tamu agung dengan penari bermahkota Siger dan suguhan tepak sirih.
              </p>
            </div>
          </Link>

          <Link
            href="/budaya/kain-tapis-lampung"
            className="group relative md:col-span-3 rounded-xl overflow-hidden min-h-[200px] bg-tapisDeep text-white"
          >
            <img
              src="/assets/photos/kain-tapis.webp"
              alt="Kain Tapis Lampung bersulam benang emas"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-tapisDeep via-tapisDeep/55 to-tapisDeep/10" />
            <div className="relative z-10 h-full flex flex-col justify-end p-5">
              <span className="inline-block self-start px-2 py-0.5 rounded bg-tapisDeep/80 text-[11px] font-bold text-tapisGoldSoft">
                WBTb 2013 • Wastra
              </span>
              <h3 className="font-serif text-2xl mt-1.5">Kain Tapis Lampung</h3>
            </div>
          </Link>

          <Link
            href="/budaya/seruit-dan-tradisi-nyeruit"
            className="group relative md:col-span-3 rounded-xl overflow-hidden min-h-[200px] bg-tapisDeep text-white"
          >
            <img
              src="/assets/photos/seruit.webp"
              alt="Hidangan Seruit khas Lampung"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-tapisDeep via-tapisDeep/55 to-tapisDeep/10" />
            <div className="relative z-10 h-full flex flex-col justify-end p-5">
              <span className="inline-block self-start px-2 py-0.5 rounded bg-tapisDeep/80 text-[11px] font-bold text-tapisGoldSoft">
                WBTb 2015 • Kuliner
              </span>
              <h3 className="font-serif text-2xl mt-1.5">Seruit &amp; Nyeruit</h3>
            </div>
          </Link>

          <Link
            href="/budaya/menara-siger-bakauheni"
            className="group relative md:col-span-6 rounded-xl overflow-hidden min-h-[200px] bg-tapisDeep text-white"
          >
            <img
              src="/assets/photos/menara-siger.webp"
              alt="Menara Siger Bakauheni Lampung Selatan"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-[50%_38%] transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-tapisDeep via-tapisDeep/55 to-tapisDeep/15" />
            <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6">
              <span className="inline-block self-start px-2.5 py-0.5 rounded bg-tapisDeep/80 text-[11px] font-bold text-tapisGoldSoft">
                Landmark • Kab. Lampung Selatan
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl mt-1.5">Menara Siger Bakauheni</h3>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. SECTION KHUSUS TANYA LOKA AI */}
      <Reveal>
        <TanyaLokaHomeSection />
      </Reveal>

      {/* 6. BUDAYA HARI INI + JALUR EKSPLORASI */}
      <section className="bg-sand/60 border-y border-tapisDeep/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm">
            <div className="lg:col-span-5 aspect-[16/10] rounded-xl overflow-hidden">
              <CultureImage
                src={budayaHariIni.image}
                alt={budayaHariIni.imageAlt}
                imageType={budayaHariIni.imageType}
              />
            </div>
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tapisGoldSoft/40 text-tapisDeep text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-tapisMaroon" /> Budaya Hari Ini
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-tapisDeep mt-3">
                {budayaHariIni.title}
              </h2>
              <p className="text-xs font-bold text-terracotta mt-1">
                {budayaHariIni.category} • {budayaHariIni.regionLabel}
              </p>
              <p className="text-sm sm:text-base text-gray-700 mt-3 leading-relaxed">
                {budayaHariIni.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/budaya/${budayaHariIni.slug}`}
                  className="px-5 py-2.5 rounded-xl bg-tapisDeep text-white text-xs font-bold hover:bg-tapisMaroon transition-colors inline-flex items-center gap-1.5"
                >
                  Baca Selengkapnya <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/peta"
                  className="px-5 py-2.5 rounded-xl border border-tapisDeep/20 text-tapisDeep text-xs font-bold hover:border-tapisDeep transition-colors inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" /> Lihat di Peta 15 Wilayah
                </Link>
              </div>
            </div>
          </div>

          {/* Jalur Eksplorasi (daftar editorial beraksen marun, bukan 5 kartu SaaS seragam) */}
          <div>
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-widest text-tapisMaroon flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Jalur Eksplorasi Terkurasi
              </span>
              <h2 className="font-serif text-3xl text-tapisDeep mt-1">
                Mulai Dari Topik Yang Kamu Minati
              </h2>
            </div>
            <div className="bg-white rounded-2xl border border-tapisDeep/12 divide-y divide-tapisDeep/10 overflow-hidden shadow-sm">
              {EXPLORER_PATHS.map((path, i) => (
                <Link
                  key={path.id}
                  href={`/budaya/${path.slugs[0]}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 px-5 py-4 hover:bg-ivory/80 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <span className="font-serif text-2xl leading-none text-tapisMaroon w-7 shrink-0">
                      0{i + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-tapisDeep group-hover:text-tapisMaroon transition-colors">
                        {path.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 mt-0.5 leading-relaxed">
                        {path.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pl-11 sm:pl-0 shrink-0 text-xs font-semibold text-tapisMaroon">
                    <span className="text-gray-500 font-normal">{path.duration}</span>
                    <span className="px-2.5 py-1 rounded-full bg-sand/70 text-tapisDeep">
                      {path.slugs.length} materi
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Interactive Dual Widget */}
          <HomeDualInteractiveWidget />
        </div>
      </section>

      {/* 6. PENUTUP BERANDA */}
      <section className="relative text-white py-24 lg:py-32 overflow-hidden bg-tapisDeep">
        <img
          src="/assets/photos/gajah-way-kambas.webp"
          alt="Gajah Sumatera di kawasan Taman Nasional Way Kambas Lampung Timur"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(90deg, rgba(43,12,16,0.92), rgba(43,12,16,0.45))",
          }}
        />
        <div
          className="siger-ornament hidden md:block absolute right-[4%] bottom-[10%] w-[min(38vw,460px)] aspect-[12/5] opacity-30 pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="font-serif text-4xl sm:text-6xl leading-tight max-w-3xl">
            Dari pesisir Krui sampai hutan Way Kambas, masih banyak cerita yang menunggu dibaca.
          </h2>
          <p className="mt-5 text-lg text-white/85 max-w-xl">
            Telusuri seluruh koleksi budaya di 15 kabupaten/kota, pelajari Aksara Lampung, atau uji wawasanmu di Arena Bermain.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/budaya" className="btn-gold">
              Jelajahi Seluruh Koleksi
            </Link>
            <Link href="/peta" className="btn-line-light">
              Buka Peta 15 Wilayah
            </Link>
            <Link href="/bermain" className="btn-line-light">
              Mainkan 6 Gim Edukasi
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
