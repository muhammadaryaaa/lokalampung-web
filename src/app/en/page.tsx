import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, CalendarDays, Gamepad2, Languages, Map } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { CultureImage } from "@/components/CultureImage";

export const metadata: Metadata = {
  title: "LokaLampung in English",
  description: "A digital encyclopedia of Lampung Province culture, Indonesia: 73 heritage entries, a map of 15 regencies and cities, the Lampung script, a 395-word dictionary, and cultural games.",
  alternates: { canonical: "/en", languages: { "id-ID": "/", "en-US": "/en" } },
};

const HIGHLIGHTS = ["tari-sigeh-penguten", "kain-tapis-lampung", "menara-siger-bakauheni", "konservasi-way-kambas", "seruit-dan-tradisi-nyeruit", "sekura-cakak-buah"];
const EN_SUMMARY: Record<string, string> = {
  "tari-sigeh-penguten": "The official welcoming dance of Lampung, offering betel leaf to honoured guests, blending Pepadun and Saibatin tradition.",
  "kain-tapis-lampung": "Handwoven cloth embroidered with gold thread, the signature textile of Lampung's two customary lineages.",
  "menara-siger-bakauheni": "The golden crown-shaped tower at Bakauheni harbour, marking the southern tip of Sumatra facing the Sunda Strait.",
  "konservasi-way-kambas": "Way Kambas National Park, home to Sumatran elephants and one of the world's key rhino conservation centres.",
  "seruit-dan-tradisi-nyeruit": "Seruit, Lampung's communal dish of grilled fish, chilli sambal, tempoyak, and fresh vegetables eaten together.",
  "sekura-cakak-buah": "The masked Sekura festival of West Lampung, held at Eid al-Fitr and crowned by a areca-palm climbing contest.",
};

export default function EnglishPage() {
  const highlights = HIGHLIGHTS.map((slug) => CULTURE_ENTRIES.find((e) => e.slug === slug)).filter(Boolean);
  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="text-xs font-bold text-terracotta">Sang Bumi Ruwa Jurai · Lampung, Indonesia</p>
        <h1 className="font-serif text-4xl sm:text-6xl text-tapisDeep mt-2 leading-tight max-w-3xl">
          One province, two customary lineages, a living heritage.
        </h1>
        <p className="text-base text-gray-700 mt-4 max-w-3xl leading-relaxed">
          LokaLampung documents the culture of Lampung Province at the southern tip of Sumatra:
          the Pepadun people of the interior and the Saibatin people of the coast. Explore{" "}
          {CULTURE_ENTRIES.length} curated heritage entries across 15 regencies and cities, learn
          the Ka-Ga-Nga script with its twelve diacritics, browse a 395-word Lampung dictionary
          with pronunciation audio, and play cultural games. The full encyclopedia is in Indonesian;
          this page is your doorway in.
        </p>
        <div className="flex flex-wrap gap-3 mt-7">
          <Link href="/budaya" className="px-5 py-3 rounded-xl bg-tapisDeep text-tapisGoldSoft text-sm font-bold inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Browse the encyclopedia
          </Link>
          <Link href="/peta" className="px-5 py-3 rounded-xl bg-white border border-tapisDeep/20 text-tapisDeep text-sm font-bold inline-flex items-center gap-2">
            <Map className="w-4 h-4" /> Cultural map
          </Link>
          <Link href="/jelajah" className="px-5 py-3 rounded-xl bg-white border border-tapisDeep/20 text-tapisDeep text-sm font-bold inline-flex items-center gap-2">
            <CalendarDays className="w-4 h-4" /> Festivals &amp; one-day routes
          </Link>
          <Link href="/belajar" className="px-5 py-3 rounded-xl bg-white border border-tapisDeep/20 text-tapisDeep text-sm font-bold inline-flex items-center gap-2">
            <Languages className="w-4 h-4" /> Script &amp; dictionary
          </Link>
          <Link href="/bermain" className="px-5 py-3 rounded-xl bg-white border border-tapisDeep/20 text-tapisDeep text-sm font-bold inline-flex items-center gap-2">
            <Gamepad2 className="w-4 h-4" /> Play cultural games
          </Link>
        </div>

        <h2 className="font-serif text-3xl text-tapisDeep mt-14">Start with these six</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {highlights.map((entry) => entry && (
            <Link key={entry.slug} href={`/budaya/${entry.slug}`} className="card-editorial bg-white rounded-2xl border border-tapisDeep/10 overflow-hidden">
              <div className="aspect-[16/10]">
                <CultureImage src={entry.image} alt={entry.imageAlt} imageType={entry.imageType} />
              </div>
              <div className="p-5">
                <h3 className="font-serif text-xl text-tapisDeep leading-snug">{entry.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed mt-1.5">{EN_SUMMARY[entry.slug]}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-tapisMaroon mt-3">
                  Read entry (Indonesian) <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <p className="text-sm text-gray-600 mt-12">
          LokaLampung is built by Information Systems students of Universitas Teknokrat Indonesia,
          supervised by Budi Santosa, S.Kom., M.Kom. <Link href="/" className="font-bold text-tapisMaroon hover:underline">Versi Bahasa Indonesia</Link>
        </p>
      </main>
    </div>
  );
}
