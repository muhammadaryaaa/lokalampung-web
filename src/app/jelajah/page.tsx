import Link from "next/link";
import type { Metadata } from "next";
import { CalendarDays, ExternalLink, MapPin, Route } from "lucide-react";
import { KALENDER_BUDAYA, RUTE_JELAJAH } from "@/data/jelajah";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { CultureImage } from "@/components/CultureImage";

export const metadata: Metadata = {
  title: "Kalender Budaya & Rute Jelajah",
  description: "Jadwal festival dan acara adat Lampung serta rute jelajah budaya satu hari di empat kawasan.",
};

export default function JelajahPage() {
  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep">Kalender Budaya &amp; Rute Jelajah</h1>
        <p className="text-sm text-gray-700 mt-2 max-w-2xl leading-relaxed">
          Kapan acara adat dan festival Lampung digelar, dan bagaimana menyusun kunjungan satu hari
          yang masuk akal di tiap kawasan. Tanggal festival dapat berubah tiap tahun, periksa sumber
          resminya sebelum berangkat.
        </p>

        <section className="mt-12">
          <h2 className="font-serif text-3xl text-tapisDeep flex items-center gap-2">
            <Route className="w-7 h-7 text-tapisMaroon" /> Rute Jelajah Satu Hari
          </h2>
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            {RUTE_JELAJAH.map((rute) => (
              <article key={rute.judul} className="bg-white rounded-2xl border border-tapisDeep/10 p-6">
                <p className="text-xs font-bold text-terracotta inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {rute.wilayah} · {rute.durasi}
                </p>
                <h3 className="font-serif text-2xl text-tapisDeep mt-1.5 leading-snug">{rute.judul}</h3>
                <ol className="mt-5 space-y-4">
                  {rute.pemberhentian.map((stop, i) => {
                    const entry = CULTURE_ENTRIES.find((e) => e.slug === stop.slug);
                    if (!entry) return null;
                    return (
                      <li key={stop.slug} className="flex gap-3.5">
                        <span className="w-7 h-7 rounded-full bg-tapisDeep text-tapisGoldSoft text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <Link href={`/budaya/${entry.slug}`} className="font-bold text-tapisDeep hover:text-tapisMaroon hover:underline">
                            {entry.title}
                          </Link>
                          <p className="text-xs text-gray-600 leading-relaxed mt-0.5">{stop.catatan}</p>
                        </div>
                        <span className="w-16 h-12 rounded-lg overflow-hidden shrink-0 hidden sm:block">
                          <CultureImage src={entry.image} alt={entry.imageAlt} imageType={entry.imageType} />
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-serif text-3xl text-tapisDeep flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-tapisMaroon" /> Kalender Budaya Lampung
          </h2>
          <div className="mt-6 bg-white rounded-2xl border border-tapisDeep/10 overflow-hidden">
            {KALENDER_BUDAYA.map((acara, i) => (
              <article key={acara.nama} className={`grid sm:grid-cols-12 gap-3 p-5 sm:p-6 ${i > 0 ? "border-t border-gray-100" : ""}`}>
                <div className="sm:col-span-3">
                  <p className="text-sm font-bold text-tapisMaroon">{acara.waktu}</p>
                  {acara.tanggalBerubah && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">
                      Tanggal berubah tiap tahun
                    </span>
                  )}
                </div>
                <div className="sm:col-span-9 min-w-0">
                  <h3 className="font-serif text-xl text-tapisDeep leading-snug">{acara.nama}</h3>
                  <p className="text-xs font-semibold text-terracotta mt-0.5">{acara.wilayah}</p>
                  <p className="text-sm text-gray-700 leading-relaxed mt-1.5">{acara.deskripsi}</p>
                  <a href={acara.sumber} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-tapisMaroon hover:underline mt-2">
                    Sumber resmi <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
