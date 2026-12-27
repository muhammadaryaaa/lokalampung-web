"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, ChevronDown, Menu, Search, X } from "lucide-react";
import { loadProgress, PROGRESS_EVENT } from "@/lib/progress";
import { SearchModal } from "./SearchModal";
import { TanyaLokaLogo } from "./TanyaLokaLogo";
import { useTanyaLoka } from "./TanyaLokaProvider";

const PRIMARY_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/sejarah", label: "Sejarah" },
  { href: "/budaya", label: "Ensiklopedia" },
  { href: "/peta", label: "Peta" },
  { href: "/belajar", label: "Belajar & Games", matches: ["/belajar", "/bermain"] },
  { href: "/galeri", label: "Galeri" },
  { href: "/jelajah-3d", label: "Jelajahi 3D" },
];

const MORE_LINKS = [
  { href: "/belajar", label: "Lab Bahasa & Aksara", desc: "20 Huruf Induk, 12 Anak Huruf & Kanvas Kaghas" },
  { href: "/bermain", label: "Arena Bermain (6 Gim)", desc: "Kuis, Tebak Budaya, Susun Aksara & Paspor" },
  { href: "/tentang", label: "Tentang & Kredit Lisensi", desc: "Prinsip verifikasi, Ruwa Jurai & atribusi" },
  { href: "/kontribusi", label: "Kontribusi Budaya", desc: "Kirim entri baru atau koreksi data" },
  { href: "/cari", label: "Pencarian Terpadu", desc: "Cari lintas budaya, peta, sejarah & kamus" },
  { href: "/jelajah", label: "Kalender & Rute Jelajah", desc: "Festival budaya dan rute kunjungan satu hari" },
  { href: "/materi", label: "Materi Ajar", desc: "Lembar ringkasan siap cetak untuk guru & siswa" },
  { href: "/kontribusi/masyarakat", label: "Kontribusi Masyarakat", desc: "Kiriman warga yang sudah disetujui moderator" },
  { href: "/en", label: "English", desc: "LokaLampung introduction in English" },
];

export function Navbar() {
  const pathname = usePathname();
  const { setOpen: openTanyaLoka } = useTanyaLoka();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const [xp, setXp] = useState(0);

  const navRef = useRef<HTMLDivElement | null>(null);
  const isDarkHeroRoute =
    pathname === "/" || pathname === "/sejarah" || pathname === "/tentang";

  useEffect(() => {
    setXp(loadProgress().xp);
    const onProgress = (e: Event) => {
      const detail = (e as CustomEvent<{ xp: number }>).detail;
      if (detail && typeof detail.xp === "number") setXp(detail.xp);
      else setXp(loadProgress().xp);
    };
    window.addEventListener(PROGRESS_EVENT, onProgress);
    return () => window.removeEventListener(PROGRESS_EVENT, onProgress);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setMoreOpen(false);
        setLearnOpen(false);
      }
    };
    const onClickOut = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
        setLearnOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOut);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOut);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
    setLearnOpen(false);
  }, [pathname]);

  const solidHeader = !isDarkHeroRoute || scrolled || mobileOpen;

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          solidHeader
            ? "bg-tapisDeep/95 backdrop-blur-md border-b border-tapisGold/30 shadow-md"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[68px] gap-2">
            {/* Brand */}
            <Link
              href="/"
              className="flex items-center gap-2.5 text-left group shrink-0"
              aria-label="LokaLampung, kembali ke beranda"
            >
              <svg
                className="w-7 h-7 text-tapisGold transition-transform duration-300 group-hover:scale-105"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.5 9L19 5L17.5 12L22 10L19 17H5L2 10L6.5 12L5 5L9.5 9L12 2ZM5 19H19V21H5V19Z" />
              </svg>
              <span className="font-serif text-2xl leading-none text-white tracking-tight">
                LokaLampung
              </span>
            </Link>

            {/* 6 Main Links + Lainnya */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi utama">
              {PRIMARY_LINKS.map((item) => {
                const isGroup = Boolean(item.matches);
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : item.matches
                    ? item.matches.some((m) => pathname.startsWith(m))
                    : pathname.startsWith(item.href);

                if (isGroup) {
                  return (
                    <div key={item.href} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setLearnOpen((v) => !v);
                          setMoreOpen(false);
                        }}
                        aria-expanded={learnOpen}
                        className={`relative px-3 py-2 text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-1 ${
                          active
                            ? "text-tapisGoldSoft"
                            : "text-white/85 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${learnOpen ? "rotate-180" : ""}`} />
                        {active && (
                          <span className="absolute left-3 right-3 bottom-1 h-0.5 bg-tapisGold rounded-full" />
                        )}
                      </button>
                      {learnOpen && (
                        <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white text-ink shadow-2xl border border-tapisDeep/15 p-2 space-y-1 animate-drawer-in">
                          <Link
                            href="/belajar"
                            className="block p-3 rounded-xl hover:bg-ivory transition-colors"
                          >
                            <p className="text-xs font-bold text-tapisDeep">Belajar Bahasa &amp; Aksara</p>
                            <p className="text-[11px] text-gray-600 mt-0.5">Dialek A/O, Ka-Ga-Nga &amp; Kanvas Kaghas</p>
                          </Link>
                          <Link
                            href="/bermain"
                            className="block p-3 rounded-xl hover:bg-ivory transition-colors"
                          >
                            <p className="text-xs font-bold text-tapisDeep">Arena Bermain Budaya</p>
                            <p className="text-[11px] text-gray-600 mt-0.5">6 minigame interaktif &amp; Paspor Pelestari</p>
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                      active
                        ? "text-tapisGoldSoft"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute left-3 right-3 bottom-1 h-0.5 bg-tapisGold rounded-full" />
                    )}
                  </Link>
                );
              })}

              {/* Lainnya Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen((v) => !v);
                    setLearnOpen(false);
                  }}
                  aria-expanded={moreOpen}
                  className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-1 ${
                    pathname === "/tentang" || pathname === "/kontribusi" || pathname === "/cari"
                      ? "text-tapisGoldSoft"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span>Lainnya</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                </button>
                {moreOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white text-ink shadow-2xl border border-tapisDeep/15 p-2 space-y-1 animate-drawer-in">
                    {MORE_LINKS.slice(2).map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="block p-3 rounded-xl hover:bg-ivory transition-colors"
                      >
                        <p className="text-xs font-bold text-tapisDeep">{item.label}</p>
                        <p className="text-[11px] text-gray-600 mt-0.5">{item.desc}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Utility */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/25 text-white text-xs font-semibold hover:bg-white/10 hover:border-tapisGold transition-colors min-h-[38px]"
                aria-label="Cari budaya"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Cari</span>
                <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] leading-none bg-white/15 rounded font-sans">
                  Ctrl K
                </kbd>
              </button>

              <Link
                href="/bermain"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-tapisGold/40 bg-white/5 text-white text-xs font-bold hover:bg-white/15 transition-colors min-h-[38px] whitespace-nowrap shrink-0"
                aria-label="Progres XP dan Arena Bermain"
              >
                <Award className="w-3.5 h-3.5 text-tapisGold" />
                <span>{xp} XP</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg border border-white/25 text-white hover:bg-white/10 min-w-[42px] min-h-[42px]"
                aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer (Thumb-friendly, solid backdrop) */}
          {mobileOpen && (
            <nav
              aria-label="Navigasi seluler"
              className="lg:hidden pb-5 pt-3 border-t border-white/15 space-y-3 max-h-[calc(100svh-72px)] overflow-y-auto bg-tapisDeep animate-drawer-in"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openTanyaLoka(true);
                }}
                className="w-full px-4 py-3 rounded-xl bg-tapisGold text-tapisDeep text-sm font-extrabold flex items-center justify-center gap-2.5 min-h-[46px]"
              >
                <TanyaLokaLogo tone="maroon-on-light" className="w-5 h-5" />
                <span>Buka Tanya Loka AI</span>
              </button>

              <p className="text-[11px] font-bold uppercase tracking-wider text-tapisGoldSoft/80 px-1 pt-1">
                Menu Utama
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { href: "/", label: "Beranda" },
                  { href: "/sejarah", label: "Sejarah" },
                  { href: "/budaya", label: "Ensiklopedia" },
                  { href: "/peta", label: "Peta Budaya" },
                  { href: "/belajar", label: "Belajar Aksara" },
                  { href: "/bermain", label: "Arena Bermain" },
                  { href: "/galeri", label: "Galeri" },
                  { href: "/jelajah-3d", label: "Jelajahi 3D" },
                ].map((item) => {
                  const active =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold min-h-[44px] flex items-center ${
                        active
                          ? "bg-white text-tapisDeep"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <p className="text-[11px] font-bold uppercase tracking-wider text-white/60 px-1 pt-1">
                Jelajah &amp; Informasi
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { href: "/tentang", label: "Tentang & Lisensi" },
                  { href: "/kontribusi", label: "Kontribusi" },
                  { href: "/cari", label: "Pencarian" },
                  { href: "/jelajah", label: "Rute Jelajah" },
                  { href: "/materi", label: "Materi Ajar" },
                  { href: "/kontribusi/masyarakat", label: "Kiriman Warga" },
                ].map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold min-h-[42px] flex items-center ${
                        active
                          ? "bg-white text-tapisDeep"
                          : "bg-white/5 border border-white/10 text-white/90 hover:bg-white/15"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          )}
        </div>
        {solidHeader && <div className="tx-band-gold opacity-75 h-[6px]" aria-hidden="true" />}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
