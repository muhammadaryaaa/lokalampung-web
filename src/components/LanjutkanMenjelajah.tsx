"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, History } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { loadProgress, PROGRESS_EVENT } from "@/lib/progress";
import { CultureImage } from "./CultureImage";

export function LanjutkanMenjelajah() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => {
      const p = loadProgress();
      setSlugs(p.history.slice(0, 4));
      setFavs(p.favorites.slice(0, 4));
    };
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, []);
  const history = slugs.map((s) => CULTURE_ENTRIES.find((e) => e.slug === s)).filter(Boolean);
  const favorites = favs.map((s) => CULTURE_ENTRIES.find((e) => e.slug === s)).filter(Boolean);
  if (history.length === 0 && favorites.length === 0) return null;
  const renderRow = (title: string, icon: React.ReactNode, items: typeof history) =>
    items.length > 0 && (
      <div>
        <h3 className="font-serif text-2xl text-tapisDeep flex items-center gap-2">{icon} {title}</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {items.map((item) => item && (
            <Link key={item.slug} href={`/budaya/${item.slug}`} className="card-editorial bg-white rounded-xl border border-tapisDeep/10 overflow-hidden">
              <div className="aspect-[16/10]">
                <CultureImage src={item.image} alt={item.imageAlt} imageType={item.imageType} />
              </div>
              <div className="p-3.5">
                <span className="text-[11px] font-bold uppercase text-terracotta">{item.category}</span>
                <p className="font-serif text-lg text-tapisDeep leading-snug mt-0.5">{item.title}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {renderRow("Lanjutkan menjelajah", <History className="w-6 h-6 text-tapisMaroon" />, history)}
      {renderRow("Favoritmu", <Heart className="w-6 h-6 text-tapisMaroon" />, favorites)}
    </section>
  );
}
