"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, Info, MapPin, Search, Sparkles } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { REGIONS_15 } from "@/data/regions";
import { SEJARAH_CHAPTERS } from "@/data/sejarah";
import { AKSARA_20, KAMUS_DATA } from "@/data/aksara";

interface TanyaLokaResponse {
  aiActive: boolean;
  mode: string;
  notice: string;
  answer: string | null;
  references: { title: string; type: string; href: string }[];
  kamusMatches?: { id: string; indonesia: string; dialekA: string; dialekO: string }[];
}

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function CariPageInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");

  // Tanya Loka state
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<TanyaLokaResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const exact = {
      cultures: CULTURE_ENTRIES.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.regionLabel.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q)
      ),
      regions: REGIONS_15.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.capital.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q)
      ),
      sejarah: SEJARAH_CHAPTERS.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.short.toLowerCase().includes(q) ||
          s.body.some((b) => b.text.toLowerCase().includes(q))
      ),
      kamus: KAMUS_DATA.filter(
        (k) =>
          k.indonesia.toLowerCase().includes(q) ||
          k.dialekA.toLowerCase().includes(q) ||
          k.dialekO.toLowerCase().includes(q)
      ),
      aksara: AKSARA_20.filter(
        (a) => a.latin.toLowerCase().includes(q)
      ),
    };
    const total = exact.cultures.length + exact.regions.length + exact.sejarah.length + exact.kamus.length + exact.aksara.length;
    if (total > 0 || q.length < 3) return { ...exact, suggestions: [] as typeof CULTURE_ENTRIES };
    const suggestions = CULTURE_ENTRIES.map((c) => ({
      entry: c,
      score: Math.min(...c.title.toLowerCase().split(/\s+/).map((w) => levenshtein(q, w)), levenshtein(q, c.title.toLowerCase())),
    }))
      .filter((x) => x.score <= 2)
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((x) => x.entry);
    return { ...exact, suggestions };
  }, [query]);

  const askTanyaLoka = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/tanya-loka", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: aiQuestion.trim() }),
      });
      const json = await res.json();
      if (!res.ok) setAiError(json.error || "Gagal memproses pertanyaan.");
      else setAiResult(json);
    } catch {
      setAiError("Gagal menghubungi server Tanya Loka.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Global Search */}
      <section>
        <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Pencarian Terpadu
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-1">
          Cari Pengetahuan Budaya Lampung
        </h1>
        <div className="mt-5 relative max-w-2xl">
          <Search className="w-5 h-5 text-tapisMaroon absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nama budaya, kabupaten/kota, istilah adat, sejarah, atau kosakata..."
            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white border border-tapisDeep/20 text-sm sm:text-base shadow-sm"
          />
        </div>
        {!query.trim() && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-gray-500 font-semibold">Coba telusuri:</span>
            {["Tapis", "Sekala Brak", "Pepadun", "Way Kambas", "Gamolan", "Seruit"].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setQuery(kw)}
                className="px-3 py-1 rounded-full bg-white border border-tapisDeep/15 text-tapisDeep font-semibold hover:border-tapisGold transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        )}

        {results && (
          <div className="mt-8 space-y-8">
            {results.cultures.length > 0 && (
              <div>
                <h2 className="font-bold text-sm uppercase tracking-wider text-tapisMaroon mb-3 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Ensiklopedia ({results.cultures.length})
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.cultures.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/budaya/${c.slug}`}
                      className="p-4 rounded-xl bg-white border border-tapisDeep/10 hover:border-tapisGold transition-colors"
                    >
                      <span className="text-[11px] font-bold text-terracotta">{c.category}</span>
                      <h3 className="font-serif text-xl text-tapisDeep mt-0.5">{c.title}</h3>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{c.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.regions.length > 0 && (
              <div>
                <h2 className="font-bold text-sm uppercase tracking-wider text-laut mb-3 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> Wilayah ({results.regions.length})
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {results.regions.map((r) => (
                    <Link
                      key={r.id}
                      href={`/peta?wilayah=${r.id}`}
                      className="px-4 py-2.5 rounded-xl bg-white border border-tapisDeep/15 text-xs font-bold text-tapisDeep hover:border-tapisGold"
                    >
                      {r.name} • {r.jurai}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {(results.sejarah.length > 0 || results.kamus.length > 0 || results.aksara.length > 0) && (
              <div className="grid md:grid-cols-2 gap-6">
                {results.sejarah.length > 0 && (
                  <div className="bg-white rounded-xl p-5 border border-tapisDeep/10">
                    <h2 className="font-bold text-xs uppercase tracking-wider text-terracotta mb-2">
                      Sejarah Lampung
                    </h2>
                    <ul className="space-y-2 text-sm">
                      {results.sejarah.map((s) => (
                        <li key={s.id}>
                          <Link href={`/sejarah#${s.id}`} className="font-semibold text-tapisDeep hover:underline">
                            {s.range} — {s.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(results.kamus.length > 0 || results.aksara.length > 0) && (
                  <div className="bg-white rounded-xl p-5 border border-tapisDeep/10">
                    <h2 className="font-bold text-xs uppercase tracking-wider text-tapisMaroon mb-2">
                      Bahasa &amp; Aksara
                    </h2>
                    <ul className="space-y-2 text-sm">
                      {results.kamus.map((k) => (
                        <li key={k.id}>
                          <Link href="/belajar#kamus" className="text-tapisDeep hover:underline">
                            <strong>{k.indonesia}</strong>: {k.dialekA} (A) / {k.dialekO} (O)
                          </Link>
                        </li>
                      ))}
                      {results.aksara.map((a) => (
                        <li key={a.id}>
                          <Link href="/belajar#aksara" className="text-tapisDeep hover:underline">
                            Huruf Induk <strong>{a.latin.toUpperCase()}</strong> (urutan ke-{a.urutan})
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {results.cultures.length === 0 &&
              results.regions.length === 0 &&
              results.sejarah.length === 0 &&
              results.kamus.length === 0 &&
              results.aksara.length === 0 && (
                <div className="text-sm text-gray-600">
                  <p>Tidak ada entri yang cocok dengan &ldquo;{query}&rdquo;.</p>
                  {results.suggestions.length > 0 && (
                    <div className="mt-3">
                      <p className="font-bold text-tapisDeep">Mungkin maksudmu:</p>
                      <ul className="mt-2 space-y-1.5">
                        {results.suggestions.map((c) => (
                          <li key={c.slug}>
                            <Link href={`/budaya/${c.slug}`} className="text-tapisMaroon font-semibold hover:underline">
                              {c.title}
                            </Link>{" "}
                            <span className="text-xs text-gray-500">({c.category})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
          </div>
        )}
      </section>

      {/* Tanya Loka Section */}
      <section className="rounded-2xl bg-white border border-tapisDeep/15 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tapisGoldSoft/40 text-tapisDeep text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-tapisMaroon" /> Tanya Loka
            </span>
            <h2 className="font-serif text-3xl text-tapisDeep mt-2">
              Asisten Pengetahuan Budaya Lampung
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Tanyakan istilah adat, perbedaan Pepadun–Saibatin, sejarah, atau rekomendasi materi budaya berdasarkan arsip terverifikasi LokaLampung.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-500 font-semibold">Contoh pertanyaan:</span>
          {[
            "Apa makna filosofi Piil Pesenggiri?",
            "Apa perbedaan adat Pepadun dan Saibatin?",
            "Di mana sentra pengrajin Kain Tapis?",
            "Apa itu Aksara Ka-Ga-Nga Lampung?",
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAiQuestion(preset)}
              className="px-3 py-1.5 rounded-full bg-ivory border border-tapisDeep/15 text-tapisDeep font-medium hover:border-tapisGold hover:bg-sand/40 transition-colors text-left"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={askTanyaLoka} className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            placeholder="Contoh: Apa makna Nemui Nyimah dan di mana sentra Kain Tapis?"
            className="flex-1 px-4 py-3 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
          />
          <button
            type="submit"
            disabled={aiLoading}
            className="px-5 py-3 rounded-xl bg-tapisDeep text-white text-xs font-bold hover:bg-tapisMaroon transition-colors disabled:opacity-50 min-h-[46px]"
          >
            {aiLoading ? "Mencari Jawaban..." : "Tanya Sekarang"}
          </button>
        </form>

        {aiError && <p className="mt-4 text-xs font-bold text-rose-700">{aiError}</p>}

        {aiResult && (
          <div className="mt-6 space-y-4">
            <div
              className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
                aiResult.aiActive
                  ? "bg-ivory border-tapisGold text-tapisDeep"
                  : "bg-amber-50 border-amber-300 text-amber-950"
              }`}
            >
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  {aiResult.aiActive ? "Mode AI Aktif (Berbasis Data LokaLampung)" : "Mode Pencarian Basis Pengetahuan Lokal"}
                </p>
                <p className="mt-0.5">{aiResult.notice}</p>
              </div>
            </div>

            {aiResult.answer && (
              <div className="p-5 rounded-xl bg-ivory/70 border border-tapisDeep/10 text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                {aiResult.answer}
              </div>
            )}

            {aiResult.references.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-tapisMaroon mb-2">
                  Referensi Terkait di LokaLampung
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {aiResult.references.map((ref) => (
                    <Link
                      key={ref.href}
                      href={ref.href}
                      className="p-3 rounded-xl border border-gray-200 hover:border-tapisGold flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-tapisDeep">{ref.title}</p>
                        <p className="text-gray-500">{ref.type}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-tapisMaroon shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function CariPage() {
  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />
      <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-12 text-sm">Memuat pencarian...</div>}>
        <CariPageInner />
      </Suspense>
    </div>
  );
}
