"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { getJuraiTokens } from "@/lib/jurai-theme";
import { Reveal } from "@/components/MotionPrimitives";

const GALLERY_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "Tarian & Pertunjukan", label: "Tarian & Pertunjukan", match: ["Tarian Tradisional", "Seni Pertunjukan"] },
  { id: "Wastra & Kriya", label: "Wastra & Kriya", match: ["Pakaian Adat dan Kain Tradisional", "Kerajinan Tradisional", "Senjata Tradisional"] },
  { id: "Kuliner & Tradisi", label: "Kuliner & Tradisi", match: ["Kuliner Khas", "Tradisi dan Upacara Adat", "Adat Istiadat"] },
  { id: "Arsitektur, Alam & Situs", label: "Arsitektur, Alam & Situs", match: ["Rumah Adat dan Arsitektur", "Situs Sejarah dan Tempat Budaya", "Aksara Lampung"] },
];

export default function GaleriPage() {
  const [filterId, setFilterId] = useState("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const items = useMemo(() => {
    const active = GALLERY_FILTERS.find((f) => f.id === filterId);
    const base =
      !active || active.id === "all"
        ? CULTURE_ENTRIES
        : CULTURE_ENTRIES.filter((c) => active.match?.includes(c.category));

    // Pastikan tidak ada gambar duplikat di Galeri Visual
    const seen = new Set<string>();
    const unique: typeof CULTURE_ENTRIES = [];
    for (const item of base) {
      if (!seen.has(item.image)) {
        seen.add(item.image);
        unique.push(item);
      }
    }
    return unique;
  }, [filterId]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, items.length]);

  const currentItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div className="pt-[68px] bg-ivory min-h-screen relative">
      <div className="tx-band-maroon" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-tapisDeep/15">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Dokumentasi &amp; Ilustrasi Visual
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-1">
              Galeri Budaya Lampung
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {GALLERY_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFilterId(f.id);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors min-h-[38px] ${
                  filterId === f.id
                    ? "bg-tapisDeep text-white"
                    : "bg-white border border-gray-200 text-tapisDeep hover:border-tapisGold"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 text-sm text-gray-600 max-w-2xl">
          Klik gambar untuk membuka tampilan penuh (lightbox) beserta keterangan sumber, jenis aset (foto dokumentasi atau ilustrasi budaya), dan tautan ke entri ensiklopedia.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
          {items.map((item, idx) => {
            const isWide = idx % 5 === 0;
            const juraiToken = getJuraiTokens(item.jurai);
            const portrait =
              item.image.includes("sigeh-penguten") || item.image.includes("tari-melinting");
            return (
              <Reveal
                key={item.slug}
                variant="mask"
                delayMs={(idx % 6) * 50}
                className={isWide ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group relative w-full h-full overflow-hidden rounded-xl bg-tapisDeep text-left cursor-zoom-in block"
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                      portrait ? "object-[50%_18%]" : ""
                    }`}
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-sm ${juraiToken.pillClass}`}>
                      {item.jurai}
                    </span>
                    {item.imageType === "ilustrasi-ai" && (
                      <span className="px-2 py-0.5 rounded-full bg-tapisDeep/85 text-tapisGoldSoft border border-tapisGold/30 text-[10px] font-semibold">
                        Ilustrasi Budaya
                      </span>
                    )}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-tapisDeep/95 via-tapisDeep/45 to-transparent text-white">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-tapisGold">
                      {item.category}
                    </p>
                    <p className="font-serif text-xl sm:text-2xl leading-tight mt-0.5">{item.title}</p>
                    <p className="text-xs text-white/75 mt-0.5">{item.regionLabel}</p>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Lightbox */}
      {currentItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${currentItem.title}`}
          className="fixed inset-0 z-[95] bg-tapisDeep/95 flex flex-col items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/25"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setLightboxIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length))}
            aria-label="Gambar sebelumnya"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white hover:bg-white/25 items-center justify-center"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <img
            src={currentItem.image}
            alt={currentItem.imageAlt}
            className="max-w-full max-h-[68vh] object-contain rounded-lg shadow-2xl"
          />

          <button
            type="button"
            onClick={() => setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length))}
            aria-label="Gambar berikutnya"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white hover:bg-white/25 items-center justify-center"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="mt-4 max-w-2xl text-center text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-tapisGold">
              {currentItem.category} •{" "}
              {currentItem.imageType === "ilustrasi-ai" ? "Ilustrasi Budaya" : "Foto Dokumentasi"}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl mt-1">{currentItem.title}</h2>
            <p className="text-xs sm:text-sm text-white/80 mt-1">{currentItem.imageCaption}</p>
            <Link
              href={`/budaya/${currentItem.slug}`}
              className="mt-3 inline-flex items-center px-4 py-2 rounded-xl bg-tapisGold text-tapisDeep text-xs font-bold hover:bg-tapisGoldSoft"
            >
              Baca Entri Lengkap →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
