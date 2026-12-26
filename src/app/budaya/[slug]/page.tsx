import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, MapPin, ShieldAlert } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { REGION_MAP } from "@/data/regions";
import { DATA_SOURCES } from "@/data/sources";
import { CultureImage } from "@/components/CultureImage";
import { DetailActions } from "@/components/DetailActions";
import { getJuraiTokens } from "@/lib/jurai-theme";

export function generateStaticParams() {
  return CULTURE_ENTRIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = CULTURE_ENTRIES.find((c) => c.slug === slug);
  if (!entry) return { title: "Entri Tidak Ditemukan" };

  return {
    title: entry.title,
    description: entry.summary,
    openGraph: {
      title: `${entry.title} — Ensiklopedia LokaLampung`,
      description: entry.summary,
      images: [{ url: entry.image, alt: entry.imageAlt }],
    },
  };
}

export default async function CultureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = CULTURE_ENTRIES.find((c) => c.slug === slug);
  if (!entry) notFound();

  const related = entry.relatedSlugs
    .map((s) => CULTURE_ENTRIES.find((c) => c.slug === s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const fallbackRelated =
    related.length >= 3
      ? related.slice(0, 3)
      : [
          ...related,
          ...CULTURE_ENTRIES.filter(
            (c) => c.slug !== entry.slug && !related.some((r) => r.slug === c.slug) && c.category === entry.category
          ),
        ].slice(0, 3);

  const sources = entry.sourceIds.map((id) => DATA_SOURCES[id]).filter(Boolean);
  const juraiToken = getJuraiTokens(entry.jurai);

  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />

      <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-gray-600 mb-6">
          <Link href="/" className="hover:text-tapisDeep">Beranda</Link>
          <span>/</span>
          <Link href="/budaya" className="hover:text-tapisDeep">Ensiklopedia</Link>
          <span>/</span>
          <span className="text-tapisDeep font-semibold">{entry.title}</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-tapisDeep text-tapisGoldSoft text-xs font-bold">
                {entry.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${juraiToken.badgeClass}`}>
                {entry.jurai}
              </span>
              {entry.wbtbStatus && (
                <span className="px-3 py-1 rounded-full bg-tapisGoldSoft/50 text-tapisDeep text-xs font-bold">
                  {entry.wbtbStatus}
                </span>
              )}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-3 leading-tight">
              {entry.title}
            </h1>
            <p className="text-sm font-semibold text-terracotta mt-1.5 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> {entry.regionLabel}
            </p>
          </div>

          <DetailActions
            slug={entry.slug}
            title={entry.title}
            summary={entry.summary}
            category={entry.category}
            jurai={entry.jurai}
          />
        </div>

        {/* Hero Image */}
        <figure className="mt-7">
          <div className="rounded-2xl overflow-hidden aspect-[16/10] max-h-[520px] border border-tapisDeep/10 shadow-md bg-tapisDeep">
            <CultureImage
              src={entry.image}
              alt={entry.imageAlt}
              imageType={entry.imageType}
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <figcaption className="mt-2.5 text-xs text-gray-600 flex flex-wrap items-center justify-between gap-2">
            <span>{entry.imageCaption}</span>
            <span>Diperbarui: {entry.updatedAt}</span>
          </figcaption>
        </figure>

        {/* Video dokumentasi */}
        {entry.video && (
          <section className="mt-7">
            <div className="rounded-2xl overflow-hidden aspect-video border border-tapisDeep/10 shadow-md bg-tapisDeep">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${entry.video.youtubeId}`}
                title={entry.video.title}
                className="w-full h-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <p className="mt-2.5 text-xs text-gray-600">
              Video: {entry.video.title} — {entry.video.channel} (YouTube)
            </p>
          </section>
        )}

        {/* Verification status banner */}
        <div
          className={`mt-6 p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
            entry.verificationStatus === "Terverifikasi"
              ? "bg-white border-tapisDeep/10 text-gray-700"
              : "bg-amber-50 border-amber-300 text-amber-950"
          }`}
        >
          {entry.verificationStatus === "Terverifikasi" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div>
            <strong>Status Dokumentasi: {entry.verificationStatus}.</strong>{" "}
            {entry.verificationStatus === "Terverifikasi"
              ? "Informasi disusun berdasarkan rujukan resmi pemerintah, WBTb Kemendikbud, atau publikasi akademik."
              : "Sebagian detail masih memerlukan penelitian lapangan atau rujukan primer tambahan."}
          </div>
        </div>

        {/* Content Sections */}
        <div className="grid lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-7">
            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10">
              <h2 className="font-serif text-2xl sm:text-3xl text-tapisDeep">Deskripsi Budaya</h2>
              <p className="mt-3 text-gray-700 leading-relaxed reading-text">{entry.description}</p>
            </section>

            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10">
              <h2 className="font-serif text-2xl sm:text-3xl text-tapisDeep">Sejarah &amp; Latar Belakang</h2>
              <p className="mt-3 text-gray-700 leading-relaxed reading-text">{entry.history}</p>
            </section>

            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10">
              <h2 className="font-serif text-2xl sm:text-3xl text-tapisDeep">Nilai &amp; Filosofi</h2>
              <p className="mt-3 text-gray-700 leading-relaxed reading-text">{entry.philosophy}</p>
            </section>

            <section className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10">
              <h2 className="font-serif text-2xl sm:text-3xl text-tapisDeep">Fungsi &amp; Karakteristik</h2>
              <p className="mt-3 text-gray-700 leading-relaxed reading-text">{entry.functionUse}</p>
              <ul className="mt-4 space-y-2">
                {entry.characteristics.map((ch) => (
                  <li key={ch} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className="w-2 h-2 rounded-full bg-tapisGold mt-1.5 shrink-0" />
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-tapisDeep/10">
              <h3 className="text-sm font-bold text-tapisDeep uppercase tracking-wider">
                Wilayah Kabupaten/Kota Terkait
              </h3>
              <div className="flex flex-wrap gap-2 mt-3">
                {entry.regionIds.map((rid) => {
                  const reg = REGION_MAP[rid];
                  if (!reg) return null;
                  return (
                    <Link
                      key={rid}
                      href={`/peta?wilayah=${rid}`}
                      className="px-3 py-1.5 rounded-lg bg-ivory border border-tapisDeep/15 text-xs font-semibold text-tapisDeep hover:border-tapisGold"
                    >
                      {reg.name}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-tapisDeep/10">
              <h3 className="text-sm font-bold text-tapisDeep uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-tapisMaroon" /> Referensi &amp; Sumber
              </h3>
              <ul className="mt-3 space-y-3">
                {sources.map((src) => (
                  <li key={src.id} className="text-xs text-gray-700 border-b border-gray-100 pb-2.5 last:border-0 last:pb-0">
                    <p className="font-bold text-tapisDeep">{src.title}</p>
                    <p className="text-gray-500 mt-0.5">{src.institution}{src.year ? ` (${src.year})` : ""}</p>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-tapisMaroon font-semibold hover:underline mt-1"
                    >
                      Buka sumber <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="tapis-surface text-white rounded-2xl p-6">
              <h3 className="font-serif text-2xl">Temukan Koreksi Data?</h3>
              <p className="text-xs text-white/80 mt-2 leading-relaxed">
                Bantu kami menjaga akurasi dokumentasi budaya Lampung dengan mengirimkan koreksi atau sumber tambahan.
              </p>
              <Link
                href={`/kontribusi?budaya=${encodeURIComponent(entry.title)}`}
                className="mt-4 inline-flex items-center px-4 py-2 rounded-xl bg-tapisGold text-tapisDeep text-xs font-bold hover:bg-tapisGoldSoft"
              >
                Ajukan Koreksi / Tambahan
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Content */}
        {fallbackRelated.length > 0 && (
          <section className="mt-14 pt-10 border-t border-tapisDeep/15">
            <h2 className="font-serif text-3xl text-tapisDeep mb-6">Budaya Terkait Lainnya</h2>
            <div className="grid sm:grid-cols-3 gap-5">
              {fallbackRelated.map((item) => (
                <Link
                  key={item.slug}
                  href={`/budaya/${item.slug}`}
                  className="card-editorial bg-white rounded-xl border border-tapisDeep/10 overflow-hidden"
                >
                  <div className="aspect-[16/10]">
                    <CultureImage src={item.image} alt={item.imageAlt} imageType={item.imageType} />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase text-terracotta">{item.category}</span>
                    <h3 className="font-serif text-xl text-tapisDeep mt-1">{item.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <Link
            href="/budaya"
            className="inline-flex items-center gap-2 text-sm font-bold text-tapisMaroon hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Ensiklopedia Budaya
          </Link>
        </div>
      </article>
    </div>
  );
}
