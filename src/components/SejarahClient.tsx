"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { EVIDENCE_LABELS, SEJARAH_CHAPTERS } from "@/data/sejarah";
import { DATA_SOURCES } from "@/data/sources";
import { TanyaLokaLogo } from "./TanyaLokaLogo";
import { useTanyaLoka } from "./TanyaLokaProvider";

const EVIDENCE_STYLES = {
  a: "bg-[#f1ddd6] text-[#5a161d]",
  t: "bg-[#f4e7b4] text-[#5c4605]",
  l: "bg-[#f3d6d0] text-[#7a2a1d]",
  h: "bg-[#e6e6e1] text-[#3a3f3b]",
};

export function SejarahClient() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { openWithQuestion, setCustomPageMeta } = useTanyaLoka();

  const jumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(SEJARAH_CHAPTERS.length - 1, idx));
    const el = chapterRefs.current[clamped];
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        });
      },
      { rootMargin: "-32% 0px -50% 0px", threshold: 0.05 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const wrap = timelineRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (window.innerHeight * 0.4 - rect.top) / rect.height));
      setScrollProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const current = SEJARAH_CHAPTERS[activeIdx];

  useEffect(() => {
    setCustomPageMeta({
      label: `Sejarah: ${current.short}`,
      contextPrompt: `Pengunjung sedang membaca bab sejarah "${current.title}" (${current.range}).`,
      suggestions: [
        `Jelaskan peristiwa utama pada masa ${current.short}`,
        `Situs apa yang terkait dengan ${current.short}?`,
        "Apa perbedaan bukti tertulis dan tradisi lisan dalam sejarah Lampung?",
        "Bagaimana peran Kepaksian Sekala Brak?",
      ],
    });
    return () => setCustomPageMeta(null);
  }, [current, setCustomPageMeta]);

  return (
    <div className="bg-ivory min-h-screen">
      {/* Hero Sejarah */}
      <section className="tapis-surface text-white pt-32 pb-16 relative overflow-hidden">
        <div
          className="siger-ornament hidden md:block absolute right-[3%] bottom-[12%] w-[min(42vw,520px)] aspect-[12/5] opacity-25 pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <p className="flex items-center gap-3 text-sm font-semibold text-tapisGold">
            <span className="w-10 h-px bg-tapisGold" />
            Sejarah Provinsi Lampung
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-tight max-w-3xl mt-4">
            Menelusuri Jejak Sejarah Lampung.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
            Mengenal perjalanan masyarakat dari zaman megalitik, prasasti Sriwijaya, Kepaksian Sekala Brak, hingga terbentuknya Provinsi Lampung melalui scrollytelling berbasis sumber.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <button type="button" onClick={() => jumpTo(0)} className="btn-gold">
              Mulai Membaca <ArrowDown className="w-4 h-4" />
            </button>
            <span className="text-sm text-white/80">
              {SEJARAH_CHAPTERS.length} periode sejarah • Setiap bab menyertakan rujukan
            </span>
          </div>
        </div>
      </section>

      {/* Sticky Progress & Chapter Chips */}
      <div className="sticky top-[68px] z-30 bg-ivory/95 backdrop-blur-md border-b border-tapisDeep/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 py-2">
          <nav aria-label="Periode sejarah" className="flex-1 flex gap-1.5 overflow-x-auto no-scrollbar">
            {SEJARAH_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-current={idx === activeIdx ? "step" : undefined}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors min-h-[38px] ${
                  idx === activeIdx
                    ? "bg-tapisDeep text-white"
                    : "border border-tapisDeep/20 text-tapisMaroon hover:border-tapisDeep"
                }`}
              >
                {ch.short}
              </button>
            ))}
          </nav>

          <button
            type="button"
            disabled={activeIdx <= 0}
            onClick={() => jumpTo(activeIdx - 1)}
            aria-label="Periode sebelumnya"
            className="p-2 rounded-lg text-tapisDeep hover:bg-sand disabled:opacity-35 min-h-[38px]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={activeIdx >= SEJARAH_CHAPTERS.length - 1}
            onClick={() => jumpTo(activeIdx + 1)}
            aria-label="Periode selanjutnya"
            className="p-2 rounded-lg text-tapisDeep hover:bg-sand disabled:opacity-35 min-h-[38px]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className="p-2 rounded-lg text-tapisDeep hover:bg-sand min-h-[38px]"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
        <div className="h-[3px] bg-tapisDeep/10">
          <div
            className="h-full bg-tapisGold transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </div>

      {/* Scrollytelling 2-Column Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-12 gap-12">
        {/* Sticky Left Visual Panel (Desktop) */}
        <aside className="lg:col-span-5 hidden lg:block">
          <div className="sticky top-[156px]">
            <div className="relative rounded-xl overflow-hidden bg-tapisDeep text-white min-h-[460px] p-7 flex flex-col justify-between shadow-xl border border-tapisGold/20">
              <img
                src={current.image}
                alt={current.imageAlt}
                className="absolute inset-0 w-full h-full object-cover opacity-80 transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-tapisDeep via-tapisDeep/65 to-tapisDeep/55" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-tapisDeep/85 border border-tapisGold/40 text-tapisGoldSoft text-xs font-bold">
                  Periode 0{activeIdx + 1} / 0{SEJARAH_CHAPTERS.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {current.imageType === "ilustrasi-ai" && (
                    <span className="px-2.5 py-0.5 rounded-full bg-tapisDeep/80 text-white/90 text-[10px]">
                      Ilustrasi Pendukung
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openWithQuestion(`Jelaskan ringkas sejarah Lampung pada periode "${current.title}" (${current.range})`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tapisDeep/85 hover:bg-tapisMaroon border border-tapisGold/45 text-tapisGoldSoft text-[11px] font-bold transition-colors"
                  >
                    <TanyaLokaLogo className="w-3.5 h-3.5" />
                    <span>Tanya Bab Ini</span>
                  </button>
                </div>
              </div>

              <div className="relative z-10">
                <p className="font-serif text-4xl leading-none text-tapisGoldSoft">
                  {current.range}
                </p>
                <h2 className="font-serif text-3xl mt-2">{current.title}</h2>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {current.sites.map((site) => (
                    <span
                      key={site}
                      className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-semibold"
                    >
                      {site}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Timeline Chapters */}
        <div className="lg:col-span-7">
          <div className="mb-10 p-4 rounded-xl bg-white border border-tapisDeep/10 text-xs sm:text-sm text-gray-700 leading-relaxed">
            <p>
              Setiap paragraf diberi label jenis bukti:{" "}
              <span className="inline-block font-bold px-2 py-0.5 rounded bg-[#f4e7b4] text-[#5c4605] text-xs">
                Bukti tertulis
              </span>{" "}
              <span className="inline-block font-bold px-2 py-0.5 rounded bg-[#f1ddd6] text-[#5a161d] text-xs">
                Temuan arkeologis
              </span>{" "}
              <span className="inline-block font-bold px-2 py-0.5 rounded bg-[#f3d6d0] text-[#7a2a1d] text-xs">
                Tradisi lisan
              </span>{" "}
              <span className="inline-block font-bold px-2 py-0.5 rounded bg-[#e6e6e1] text-[#3a3f3b] text-xs">
                Penafsiran
              </span>
              . Menemukan kekeliruan?{" "}
              <Link href="/kontribusi?budaya=Sejarah+Lampung" className="underline font-bold text-tapisMaroon">
                Kirim koreksi
              </Link>
              .
            </p>
          </div>

          <div ref={timelineRef} className="relative pl-7 border-l-2 border-tapisDeep/15 space-y-16">
            {SEJARAH_CHAPTERS.map((ch, idx) => {
              const isActive = idx === activeIdx;
              const sources = ch.sourceIds.map((id) => DATA_SOURCES[id]).filter(Boolean);
              return (
                <article
                  key={ch.id}
                  id={ch.id}
                  data-idx={idx}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  className={`relative scroll-mt-36 transition-opacity duration-300 ${
                    isActive ? "opacity-100" : "lg:opacity-60"
                  }`}
                >
                  <span
                    className={`absolute -left-[35px] top-1.5 w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                      isActive
                        ? "bg-tapisGold border-tapisDeep scale-125"
                        : "bg-ivory border-tapisDeep/40"
                    }`}
                  />

                  <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
                    {ch.range}
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl text-tapisDeep mt-1 leading-tight">
                    {ch.title}
                  </h2>

                  {/* Mobile inline image */}
                  <div className="lg:hidden mt-4 rounded-xl overflow-hidden aspect-[16/9] bg-tapisDeep">
                    <img src={ch.image} alt={ch.imageAlt} loading="lazy" className="w-full h-full object-cover" />
                  </div>

                  <div className="mt-4 space-y-4">
                    {ch.body.map((para, pIdx) => (
                      <div key={pIdx}>
                        <span
                          className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded ${
                            EVIDENCE_STYLES[para.kind]
                          }`}
                        >
                          {EVIDENCE_LABELS[para.kind]}
                        </span>
                        <p className="text-gray-800 leading-relaxed mt-1">{para.text}</p>
                      </div>
                    ))}
                  </div>

                  {ch.relatedRegionId && (
                    <div className="mt-5">
                      <Link
                        href={`/budaya?wilayah=${ch.relatedRegionId}`}
                        className="inline-flex items-center px-4 py-2 rounded-xl bg-tapisDeep text-white text-xs font-bold hover:bg-tapisMaroon transition-colors"
                      >
                        Lihat Budaya Wilayah Terkait →
                      </Link>
                    </div>
                  )}

                  <div className="mt-5 pt-4 border-t border-tapisDeep/10 text-xs text-gray-600">
                    <span className="font-bold text-tapisDeep">Sumber rujukan: </span>
                    {sources.map((s, sIdx) => (
                      <span key={s.id}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-tapisMaroon hover:text-terracotta inline-flex items-center gap-0.5"
                        >
                          {s.title} <ExternalLink className="w-3 h-3" />
                        </a>
                        {sIdx < sources.length - 1 ? " • " : ""}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
