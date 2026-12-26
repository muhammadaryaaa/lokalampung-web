"use client";

import { useEffect, useState } from "react";
import { Check, Heart, MessageCircle, Send, Share2, Type } from "lucide-react";
import { loadProgress, recordHistorySlug, toggleFavoriteSlug } from "@/lib/progress";
import { TanyaLokaLogo } from "./TanyaLokaLogo";
import { useTanyaLoka } from "./TanyaLokaProvider";

interface DetailActionsProps {
  slug: string;
  title: string;
  summary: string;
  category?: string;
  jurai?: string;
}

export function DetailActions({ slug, title, summary, category, jurai }: DetailActionsProps) {
  const [isFav, setIsFav] = useState(false);
  const [copied, setCopied] = useState(false);
  const { openWithQuestion, setCustomPageMeta } = useTanyaLoka();

  const [fontScale, setFontScale] = useState(1);
  useEffect(() => {
    setIsFav(loadProgress().favorites.includes(slug));
    recordHistorySlug(slug);
    const saved = Number(localStorage.getItem("lokalampung_reading_scale") || "1");
    if (saved >= 1 && saved <= 1.3) {
      setFontScale(saved);
      document.documentElement.style.setProperty("--reading-scale", String(saved));
    }
  }, [slug]);

  const cycleFont = () => {
    const next = fontScale >= 1.3 ? 1 : Math.round((fontScale + 0.15) * 100) / 100;
    setFontScale(next);
    localStorage.setItem("lokalampung_reading_scale", String(next));
    document.documentElement.style.setProperty("--reading-scale", String(next));
  };

  useEffect(() => {
    setCustomPageMeta({
      label: title,
      contextPrompt: `Pengunjung sedang membaca entri ensiklopedia "${title}" (Kategori: ${category || "Budaya Lampung"}, Jurai: ${jurai || "Pepadun & Saibatin"}).`,
      suggestions: [
        `Jelaskan makna dan filosofi ${title}`,
        `Dari wilayah mana ${title} berasal dan bagaimana sejarahnya?`,
        `Apa fungsi ${title} dalam adat Lampung?`,
        "Apa hubungan tradisi ini dengan falsafah Piil Pesenggiri?",
      ],
    });
    return () => setCustomPageMeta(null);
  }, [title, category, jurai, setCustomPageMeta]);

  const handleFav = () => {
    const res = toggleFavoriteSlug(slug);
    setIsFav(res.added);
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} — LokaLampung`, text: summary, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={() => openWithQuestion(`Jelaskan secara ringkas sejarah dan makna filosofis dari ${title}`)}
        className="px-4 py-2.5 rounded-xl bg-tapisDeep text-tapisGoldSoft hover:bg-tapisMaroon border border-tapisGold/40 text-xs font-bold inline-flex items-center gap-2 min-h-[42px] transition-colors"
      >
        <TanyaLokaLogo className="w-4 h-4" />
        <span>Tanya Loka</span>
      </button>

      <button
        type="button"
        onClick={handleFav}
        className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 min-h-[42px] transition-colors ${
          isFav
            ? "bg-tapisMaroon text-white border-tapisMaroon"
            : "bg-white border-tapisDeep/20 text-tapisDeep hover:border-tapisMaroon"
        }`}
      >
        <Heart className={`w-4 h-4 ${isFav ? "fill-current" : ""}`} />
        <span>{isFav ? "Tersimpan" : "Simpan Favorit"}</span>
      </button>

      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title} — LokaLampung\n${typeof window !== "undefined" ? window.location.href : ""}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2.5 rounded-xl border border-tapisDeep/20 bg-white text-tapisDeep hover:border-emerald-600 text-xs font-bold inline-flex items-center gap-2 min-h-[42px] transition-colors"
      >
        <MessageCircle className="w-4 h-4 text-emerald-700" />
        <span>WhatsApp</span>
      </a>
      <a
        href={`https://t.me/share/url?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "")}&text=${encodeURIComponent(`${title} — LokaLampung`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2.5 rounded-xl border border-tapisDeep/20 bg-white text-tapisDeep hover:border-sky-600 text-xs font-bold inline-flex items-center gap-2 min-h-[42px] transition-colors"
      >
        <Send className="w-4 h-4 text-sky-700" />
        <span>Telegram</span>
      </a>
      <button
        type="button"
        onClick={cycleFont}
        aria-label="Ubah ukuran huruf bacaan"
        className="px-4 py-2.5 rounded-xl border border-tapisDeep/20 bg-white text-tapisDeep hover:border-tapisGold text-xs font-bold inline-flex items-center gap-2 min-h-[42px] transition-colors"
      >
        <Type className="w-4 h-4" />
        <span>Huruf {Math.round(fontScale * 100)}%</span>
      </button>
      <button
        type="button"
        onClick={handleShare}
        className="px-4 py-2.5 rounded-xl border border-tapisDeep/20 bg-white text-tapisDeep hover:border-tapisGold text-xs font-bold inline-flex items-center gap-2 min-h-[42px] transition-colors"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Share2 className="w-4 h-4" />}
        <span>{copied ? "Tautan Disalin" : "Bagikan"}</span>
      </button>
    </div>
  );
}
