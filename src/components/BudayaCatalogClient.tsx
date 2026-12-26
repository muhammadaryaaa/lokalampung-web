"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Heart, SearchX, SlidersHorizontal, X } from "lucide-react";
import { ALL_CULTURE_CATEGORIES, CultureEntry } from "@/data/types";
import { REGIONS_15 } from "@/data/regions";
import { loadProgress, PROGRESS_EVENT, toggleFavoriteSlug } from "@/lib/progress";
import { getJuraiTokens } from "@/lib/jurai-theme";
import { CultureImage } from "./CultureImage";

interface Props {
  entries: CultureEntry[];
}

const PAGE_SIZE = 12;

export function BudayaCatalogClient({ entries }: Props) {
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("kategori") || "all");
  const [region, setRegion] = useState(searchParams.get("wilayah") || "all");
  const [jurai, setJurai] = useState(searchParams.get("jurai") || "all");
  const [sortBy, setSortBy] = useState<"featured" | "az" | "za">("featured");
  const [favOnly, setFavOnly] = useState(false);
  const [wbtbOnly, setWbtbOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setFavorites(loadProgress().favorites);
    const onProgress = () => setFavorites(loadProgress().favorites);
    window.addEventListener(PROGRESS_EVENT, onProgress);
    return () => window.removeEventListener(PROGRESS_EVENT, onProgress);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = entries.filter((item) => {
      if (favOnly && !favorites.includes(item.slug)) return false;
      if (wbtbOnly && !item.wbtbStatus) return false;
      if (category !== "all" && item.category !== category) return false;
      if (region !== "all" && !item.regionIds.includes(region)) return false;
      if (jurai !== "all" && !item.jurai.toLowerCase().includes(jurai.toLowerCase())) return false;
      if (q) {
        const hay = `${item.title} ${item.category} ${item.regionLabel} ${item.summary} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "az") return [...list].sort((a, b) => a.title.localeCompare(b.title, "id"));
    if (sortBy === "za") return [...list].sort((a, b) => b.title.localeCompare(a.title, "id"));
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [entries, search, category, region, jurai, sortBy, favOnly, favorites, wbtbOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setRegion("all");
    setJurai("all");
    setSortBy("featured");
    setFavOnly(false);
    setWbtbOnly(false);
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== "all" ||
    region !== "all" ||
    jurai !== "all" ||
    favOnly;

  const selectedRegionName = useMemo(
    () => REGIONS_15.find((r) => r.id === region)?.name || region,
    [region]
  );

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-tapisDeep/15">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
            Arsip Kurasi Terverifikasi
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-1">
            Ensiklopedia Budaya Lampung
          </h1>
          <p className="text-sm text-gray-600 mt-1.5 max-w-2xl">
            Telusuri {entries.length} entri warisan seni, wastra, kuliner, bahasa, aksara, hingga situs sejarah dari seluruh 15 kabupaten/kota.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFavOnly((prev) => !prev);
            setPage(1);
          }}
          className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors inline-flex items-center gap-2 min-h-[42px] self-start md:self-auto ${
            favOnly
              ? "bg-tapisMaroon text-white border-tapisMaroon"
              : "bg-white border-gray-200 text-tapisDeep hover:border-tapisMaroon"
          }`}
        >
          <Heart className={`w-4 h-4 ${favOnly ? "fill-current" : ""}`} />
          <span>Favorit Lokal ({favorites.length})</span>
        </button>
        <button
          type="button"
          onClick={() => { setWbtbOnly((v) => !v); setPage(1); }}
          aria-pressed={wbtbOnly}
          className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors inline-flex items-center gap-2 min-h-[42px] self-start md:self-auto ${wbtbOnly ? "bg-tapisDeep text-tapisGoldSoft border-tapisDeep" : "bg-white border-gray-200 text-tapisDeep hover:border-tapisGold"}`}
        >
          <span>Terdaftar WBTb saja</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 mt-8 items-start">
        {/* Sidebar Filter */}
        <aside className="lg:col-span-3 min-w-0 w-full lg:sticky lg:top-24 bg-white rounded-2xl p-5 border border-tapisDeep/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-tapisDeep flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-tapisMaroon" /> Saring Entri
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-terracotta hover:underline"
            >
              Reset
            </button>
          </div>

          <div>
            <label htmlFor="filter-search" className="block text-xs font-semibold text-gray-600 mb-1.5">
              Kata Kunci
            </label>
            <input
              id="filter-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="mis. Tapis, Siger, Way Kanan..."
              className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-tapisDeep"
            />
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-semibold text-gray-600 mb-1.5">
              Kategori (17 Kategori)
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-tapisDeep"
            >
              <option value="all">Semua Kategori</option>
              {ALL_CULTURE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-region" className="block text-xs font-semibold text-gray-600 mb-1.5">
              Wilayah (15 Kab/Kota)
            </label>
            <select
              id="filter-region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-tapisDeep"
            >
              <option value="all">Semua 15 Wilayah</option>
              {REGIONS_15.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-gray-600 mb-1.5">Jurai Adat</span>
            <div className="grid grid-cols-3 gap-1.5">
              {["all", "Pepadun", "Saibatin"].map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => {
                    setJurai(j);
                    setPage(1);
                  }}
                  className={`px-2 py-2 rounded-lg text-xs font-bold transition-colors ${
                    jurai === j
                      ? "bg-tapisDeep text-white"
                      : "bg-ivory text-tapisDeep hover:bg-sand"
                  }`}
                >
                  {j === "all" ? "Semua" : j}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="filter-sort" className="block text-xs font-semibold text-gray-600 mb-1.5">
              Urutkan
            </label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "az" | "za")}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
            >
              <option value="featured">Sorotan Utama</option>
              <option value="az">Abjad A–Z</option>
              <option value="za">Abjad Z–A</option>
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-ivory border border-tapisDeep/10 text-xs text-tapisDeep">
            <p className="font-bold">Menampilkan {filtered.length} entri</p>
            <p className="text-gray-600 mt-0.5">Mencakup 15 kabupaten/kota di Provinsi Lampung.</p>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9 min-w-0 w-full space-y-6">
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 bg-white px-4 py-3 rounded-xl border border-tapisDeep/10 text-xs">
              <span className="font-bold text-gray-500">Filter aktif:</span>
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory border border-tapisDeep/15 font-semibold text-tapisDeep hover:border-tapisMaroon"
                >
                  &ldquo;{search.trim()}&rdquo; <X className="w-3 h-3" />
                </button>
              )}
              {category !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("all");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory border border-tapisDeep/15 font-semibold text-tapisDeep hover:border-tapisMaroon"
                >
                  {category} <X className="w-3 h-3" />
                </button>
              )}
              {region !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    setRegion("all");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory border border-tapisDeep/15 font-semibold text-tapisDeep hover:border-tapisMaroon"
                >
                  {selectedRegionName} <X className="w-3 h-3" />
                </button>
              )}
              {jurai !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    setJurai("all");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ivory border border-tapisDeep/15 font-semibold text-tapisDeep hover:border-tapisMaroon"
                >
                  Jurai: {jurai} <X className="w-3 h-3" />
                </button>
              )}
              {favOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setFavOnly(false);
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tapisMaroon text-white font-semibold"
                >
                  Hanya Favorit <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto font-bold text-terracotta hover:underline"
              >
                Bersihkan semua
              </button>
            </div>
          )}
          {pageItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-tapisDeep/10">
              <SearchX className="w-10 h-10 text-gray-400 mx-auto" />
              <h2 className="text-lg font-bold text-tapisDeep mt-3">Tidak ada entri yang cocok</h2>
              <p className="text-sm text-gray-600 mt-1">
                Coba ubah kata kunci pencarian atau reset filter wilayah dan kategori.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-4 py-2 rounded-xl bg-tapisDeep text-white text-xs font-bold"
              >
                Tampilkan Semua Entri
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {pageItems.map((item) => {
                const isFav = favorites.includes(item.slug);
                const juraiToken = getJuraiTokens(item.jurai);
                return (
                  <article
                    key={item.slug}
                    className={`card-editorial bg-white rounded-xl border border-tapisDeep/10 overflow-hidden flex flex-col justify-between ${juraiToken.accentBorderClass}`}
                  >
                    <div>
                      <Link href={`/budaya/${item.slug}`} className="block aspect-[16/10] relative">
                        <CultureImage
                          src={item.image}
                          alt={item.imageAlt}
                          imageType={item.imageType}
                        />
                      </Link>
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                            {item.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const res = toggleFavoriteSlug(item.slug);
                              setFavorites(res.state.favorites);
                            }}
                            aria-label={isFav ? `Hapus ${item.title} dari favorit` : `Simpan ${item.title} ke favorit`}
                            className="p-1.5 rounded-full hover:bg-ivory text-tapisMaroon transition-colors"
                          >
                            <Heart className={`w-4 h-4 ${isFav ? "fill-tapisMaroon" : ""}`} />
                          </button>
                        </div>

                        <Link href={`/budaya/${item.slug}`}>
                          <h3 className="font-serif text-2xl text-tapisDeep mt-1 hover:text-tapisMaroon transition-colors leading-snug">
                            {item.title}
                          </h3>
                        </Link>
                        <p className="text-xs font-semibold text-gray-500 mt-1">{item.regionLabel}</p>
                        <p className="text-sm text-gray-700 mt-2.5 line-clamp-3 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-gray-100">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${juraiToken.badgeClass}`}>
                        {item.jurai}
                      </span>
                      <Link
                        href={`/budaya/${item.slug}`}
                        className="text-xs font-bold text-tapisMaroon hover:underline"
                      >
                        Baca detail →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label="Paginasi ensiklopedia" className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => changePage(Math.max(1, currentPage - 1))}
                className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-tapisDeep disabled:opacity-40"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => changePage(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`w-9 h-9 rounded-xl text-xs font-bold ${
                    p === currentPage
                      ? "bg-tapisDeep text-white"
                      : "bg-white border border-gray-200 text-tapisDeep hover:border-tapisGold"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => changePage(Math.min(totalPages, currentPage + 1))}
                className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-tapisDeep disabled:opacity-40"
              >
                Berikutnya
              </button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
