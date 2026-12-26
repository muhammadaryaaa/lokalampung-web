"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, MapPin, Search, Sparkles, X } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { REGIONS_15 } from "@/data/regions";
import { SEJARAH_CHAPTERS } from "@/data/sejarah";
import { AKSARA_20, KAMUS_DATA } from "@/data/aksara";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        cultures: CULTURE_ENTRIES.slice(0, 4),
        regions: REGIONS_15.slice(0, 3),
        sejarah: [],
        language: [],
      };
    }

    return {
      cultures: CULTURE_ENTRIES.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.regionLabel.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q)
      ).slice(0, 6),
      regions: REGIONS_15.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.capital.toLowerCase().includes(q) ||
          r.jurai.toLowerCase().includes(q)
      ).slice(0, 4),
      sejarah: SEJARAH_CHAPTERS.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.short.toLowerCase().includes(q) ||
          s.sites.some((site) => site.toLowerCase().includes(q))
      ).slice(0, 3),
      language: [
        ...KAMUS_DATA.filter(
          (k) =>
            k.indonesia.toLowerCase().includes(q) ||
            k.dialekA.toLowerCase().includes(q) ||
            k.dialekO.toLowerCase().includes(q)
        ).map((k) => ({ label: `${k.indonesia}: ${k.dialekA} (A) / ${k.dialekO} (O)`, href: "/belajar#kamus" })),
        ...AKSARA_20.filter(
          (a) => a.latin.toLowerCase().includes(q)
        ).map((a) => ({ label: `Huruf Induk Aksara Lampung "${a.latin}" (urutan ke-${a.urutan})`, href: "/belajar#aksara" })),
      ].slice(0, 4),
    };
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian global LokaLampung"
      className="fixed inset-0 z-[90] flex items-start justify-center bg-tapisDeep/75 backdrop-blur-sm p-4 pt-16 sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-tapisDeep/15 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-tapisDeep/10">
          <Search className="w-5 h-5 text-tapisMaroon shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari budaya, sejarah, 15 kabupaten/kota, kosakata, atau aksara..."
            className="w-full text-sm sm:text-base text-ink placeholder:text-gray-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-tapisDeep"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-4 space-y-5">
          {results.cultures.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-tapisMaroon mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Ensiklopedia Budaya
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {results.cultures.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/budaya/${c.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 hover:border-tapisGold hover:bg-ivory/70 transition-colors"
                  >
                    <img
                      src={c.image}
                      alt={c.title}
                      className="w-11 h-11 rounded-lg object-cover shrink-0 bg-tapisDeep"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-tapisDeep truncate">{c.title}</p>
                      <p className="text-xs text-gray-600 truncate">{c.category} • {c.regionLabel}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.regions.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-laut mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Wilayah Kabupaten/Kota
              </p>
              <div className="flex flex-wrap gap-2">
                {results.regions.map((r) => (
                  <Link
                    key={r.id}
                    href={`/peta?wilayah=${r.id}`}
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-lg bg-ivory border border-tapisDeep/15 text-xs font-semibold text-tapisDeep hover:border-tapisGold"
                  >
                    {r.name} ({r.jurai})
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.sejarah.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-terracotta mb-2 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Sejarah Lampung
              </p>
              <div className="space-y-1.5">
                {results.sejarah.map((s) => (
                  <Link
                    key={s.id}
                    href={`/sejarah#${s.id}`}
                    onClick={onClose}
                    className="block p-2.5 rounded-xl bg-ivory/80 hover:bg-sand/70 text-xs font-semibold text-tapisDeep"
                  >
                    {s.range} — {s.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.language.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-tapisMaroon mb-2">
                Bahasa &amp; Aksara Lampung
              </p>
              <div className="space-y-1.5">
                {results.language.map((item, idx) => (
                  <Link
                    key={idx}
                    href={item.href}
                    onClick={onClose}
                    className="block p-2.5 rounded-xl bg-ivory/80 hover:bg-sand/70 text-xs font-semibold text-tapisDeep"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.cultures.length === 0 &&
            results.regions.length === 0 &&
            results.sejarah.length === 0 &&
            results.language.length === 0 && (
              <p className="text-sm text-gray-600 text-center py-6">
                Tidak ada hasil langsung untuk &ldquo;{query}&rdquo;. Coba buka halaman pencarian lengkap atau tanya ke Tanya Loka.
              </p>
            )}
        </div>

        <div className="px-4 py-3 bg-ivory border-t border-tapisDeep/10 flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/cari${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-tapisMaroon hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5 text-tapisGold" />
            Buka Pencarian Lengkap &amp; Tanya Loka
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <span className="text-[11px] text-gray-500">Tekan ESC untuk menutup</span>
        </div>
      </div>
    </div>
  );
}
