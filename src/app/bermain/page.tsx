"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  Grid3X3,
  HelpCircle,
  Layers,
  Lightbulb,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import {
  PASANG_KATA_BANK,
  PUZZLE_IMAGES,
  QUIZ_BANK,
  SUSUN_AKSARA_BANK,
  TEBAK_BUDAYA_BANK,
  TEBAK_WILAYAH_BANK,
} from "@/data/games";
import { AKSARA_20, ANAK_SURAT } from "@/data/aksara";
import { AksaraTile } from "@/components/AksaraTile";
import { SertifikatPaspor } from "@/components/SertifikatPaspor";
import { loadProgress, LocalProgressState, markGameWon, PROGRESS_EVENT, resetAllProgress } from "@/lib/progress";

type GameId = "kuis" | "tebak" | "susun" | "pasang" | "puzzle" | "wilayah";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffledOptions<T extends { options: string[]; answerIndex: number }>(item: T): T {
  const correct = item.options[item.answerIndex];
  const options = shuffle(item.options);
  return { ...item, options, answerIndex: options.indexOf(correct) };
}

const GAME_CATALOG: { id: GameId; num: string; tag: string; title: string; desc: string; icon: React.ReactNode }[] = [
  { id: "kuis", num: "01", tag: "Trivia • Level Kesulitan", title: "Kuis Budaya Lampung", desc: "Pilihan ganda dengan level mudah, sedang, dan sulit beserta pembahasan.", icon: <HelpCircle className="w-3.5 h-3.5" /> },
  { id: "tebak", num: "02", tag: "Petunjuk Bertahap", title: "Tebak Budaya", desc: "Tebak nama warisan budaya dari foto dan 3 petunjuk bertahap.", icon: <Lightbulb className="w-3.5 h-3.5" /> },
  { id: "susun", num: "03", tag: "Aksara Ka-Ga-Nga", title: "Susun Aksara", desc: "Susun kepingan huruf induk Aksara Lampung menjadi kosakata yang tepat.", icon: <Puzzle className="w-3.5 h-3.5" /> },
  { id: "pasang", num: "04", tag: "Memori Bahasa", title: "Pasangkan Kata", desc: "Cocokkan pasangan kosakata Bahasa Lampung dengan arti Bahasa Indonesia.", icon: <Layers className="w-3.5 h-3.5" /> },
  { id: "puzzle", num: "05", tag: "Visual & Timer", title: "Puzzle Budaya", desc: "Susun potongan gambar budaya Lampung dengan penghitung waktu & level.", icon: <Grid3X3 className="w-3.5 h-3.5" /> },
  { id: "wilayah", num: "06", tag: "Geografi 15 Kab/Kota", title: "Tebak Wilayah", desc: "Identifikasi kabupaten/kota di Provinsi Lampung berdasarkan ciri budayanya.", icon: <Compass className="w-3.5 h-3.5" /> },
];

function getPasporTier(xp: number) {
  if (xp >= 300) return { title: "Duta Pelestari Budaya", nextAt: 500, level: 4 };
  if (xp >= 150) return { title: "Sahabat Tapis & Aksara", nextAt: 300, level: 3 };
  if (xp >= 50) return { title: "Penjelajah Ruwa Jurai", nextAt: 150, level: 2 };
  return { title: "Pengembara Awal", nextAt: 50, level: 1 };
}

export default function BermainPage() {
  const [activeGame, setActiveGame] = useState<GameId>("kuis");
  const [progress, setProgress] = useState<LocalProgressState | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const catalogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    const sync = () => setProgress(loadProgress());
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_EVENT, sync);
  }, []);

  const selectGame = (id: GameId) => {
    setActiveGame(id);
    setTimeout(() => {
      if (stageRef.current) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stageRef.current.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    }, 60);
  };

  const currentMeta = GAME_CATALOG.find((g) => g.id === activeGame) || GAME_CATALOG[0];
  const xp = progress?.xp ?? 0;
  const tier = getPasporTier(xp);
  const tierPercent = Math.min(100, Math.round((xp / tier.nextAt) * 100));

  const badges = useMemo(() => {
    const won = progress?.gamesWon;
    const practiced = progress?.practicedLetters.length || 0;
    return [
      { id: "b1", name: "Penjelajah Awal", desc: "Selesaikan Kuis Budaya", unlocked: Boolean(won?.kuis) },
      { id: "b2", name: "Detektif Warisan", desc: "Menangkan Tebak Budaya", unlocked: Boolean(won?.tebak) },
      { id: "b3", name: "Juru Tulis Ka-Ga-Nga", desc: "Menangkan Susun Aksara atau latih 5 huruf", unlocked: Boolean(won?.susun) || practiced >= 5 },
      { id: "b4", name: "Penjaga Jejak Wilayah", desc: "Menangkan Puzzle atau Tebak Wilayah", unlocked: Boolean(won?.puzzle || won?.wilayah) },
    ];
  }, [progress]);

  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-tapisDeep/15">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
              Edukasi Interaktif • 6 Minigame &amp; Paspor Pelestari
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-1">
              Arena Bermain Budaya
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Pilih permainan di bawah untuk langsung masuk ke panggung fokus, kumpulkan XP, dan naikkan tingkat Paspor Pelestari.
            </p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-white border border-tapisDeep/15 text-xs font-semibold text-gray-700 flex flex-wrap items-center gap-3 self-start">
            <span className="inline-flex items-center gap-1.5 text-tapisDeep font-bold">
              <ShieldCheck className="w-4 h-4 text-tapisGold" />
              Lv.{tier.level}: {tier.title}
            </span>
            <span>
              Total: <strong className="text-tapisDeep">{xp} XP</strong>
            </span>
            <button
              type="button"
              onClick={() => setProgress(resetAllProgress())}
              className="text-rose-700 font-bold hover:underline"
            >
              Reset Skor
            </button>
          </div>
        </div>

        {/* 6 Game Cards */}
        <div ref={catalogRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 scroll-mt-24">
          {GAME_CATALOG.map((g) => {
            const isSelected = activeGame === g.id;
            const won = progress?.gamesWon[g.id];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGame(g.id)}
                className={`p-5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? "bg-tapisDeep text-white border-tapisGold shadow-lg -translate-y-0.5"
                    : "bg-white border-tapisDeep/10 text-tapisDeep hover:border-tapisGold hover:-translate-y-0.5"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                        isSelected ? "text-tapisGold" : "text-terracotta"
                      }`}
                    >
                      {g.icon} {g.tag}
                    </span>
                    {won && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                        <CheckCircle2 className="w-3 h-3" /> Tuntas
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif text-2xl mt-2">{g.num}. {g.title}</h2>
                  <p className={`text-xs mt-1.5 leading-relaxed ${isSelected ? "text-white/80" : "text-gray-600"}`}>
                    {g.desc}
                  </p>
                </div>
                <span className={`mt-4 text-xs font-bold ${isSelected ? "text-tapisGoldSoft" : "text-tapisMaroon"}`}>
                  {isSelected ? "Sedang Aktif di Panggung ↓" : "Mainkan Sekarang →"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Focused Game Stage */}
        <div
          ref={stageRef}
          className="scroll-mt-24 rounded-2xl bg-white border border-tapisDeep/15 shadow-md overflow-hidden"
        >
          <div className="px-6 py-4 bg-ivory border-b border-tapisDeep/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
                Panggung Aktif • {currentMeta.num}
              </span>
              <p className="font-serif text-2xl text-tapisDeep leading-tight">
                {currentMeta.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="px-3.5 py-2 rounded-xl bg-white border border-tapisDeep/15 text-xs font-bold text-tapisDeep hover:border-tapisGold inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Pilih Gim Lain
            </button>
          </div>

          <div key={activeGame} className="p-6 sm:p-8 animate-drawer-in">
            {activeGame === "kuis" && <GameKuis />}
            {activeGame === "tebak" && <GameTebakBudaya />}
            {activeGame === "susun" && <GameSusunAksara />}
            {activeGame === "pasang" && <GamePasangKata />}
            {activeGame === "puzzle" && <GamePuzzleBudaya />}
            {activeGame === "wilayah" && <GameTebakWilayah />}
          </div>
        </div>

        {/* Paspor Pelestari Budaya (Gamifikasi Lokal) */}
        <section className="rounded-2xl tapis-surface text-white p-6 sm:p-8 border border-tapisGold/30 shadow-lg space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-tapisGold">
                Paspor Pelestari Budaya (Sistem Gamifikasi Lokal)
              </span>
              <h2 className="font-serif text-3xl mt-1">Tingkat {tier.level}: {tier.title}</h2>
              <p className="text-xs text-white/75 mt-1">
                Tersimpan otomatis di peramban Anda tanpa perlu akun. Kumpulkan XP hingga {tier.nextAt} XP untuk naik tingkat.
              </p>
            </div>
            <div className="w-full md:w-64">
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-tapisGoldSoft">{xp} XP</span>
                <span className="text-white/70">Target {tier.nextAt} XP</span>
              </div>
              <div className="h-2.5 rounded-full bg-black/30 overflow-hidden">
                <div
                  className="h-full bg-tapisGold rounded-full transition-all duration-500"
                  style={{ width: `${tierPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`p-4 rounded-xl border ${
                  b.unlocked
                    ? "bg-white/12 border-tapisGold text-white"
                    : "bg-black/20 border-white/10 text-white/60"
                }`}
              >
                <Award className={`w-7 h-7 ${b.unlocked ? "text-tapisGold" : "text-white/35"}`} />
                <p className="font-bold text-sm mt-2">{b.name}</p>
                <p className="text-xs opacity-80 mt-0.5">{b.desc}</p>
                <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider text-tapisGoldSoft">
                  {b.unlocked ? "Terbuka ✓" : "Terkunci"}
                </span>
              </div>
            ))}
          </div>
          <SertifikatPaspor xp={xp} tierTitle={tier.title} tierLevel={tier.level} />
        </section>
      </div>
    </div>
  );
}

/* ==================== 1. KUIS BUDAYA ==================== */
function GameKuis() {
  const [level, setLevel] = useState<"all" | "mudah" | "sedang" | "sulit">("all");
  const makeSession = (lv: typeof level) =>
    shuffle(lv === "all" ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.level === lv))
      .slice(0, 10)
      .map(shuffledOptions);
  const [questions, setQuestions] = useState(() => makeSession("all"));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const restart = (nextLevel = level) => {
    setLevel(nextLevel);
    setQuestions(makeSession(nextLevel));
    setIdx(0);
    setScore(0);
    setChoice(null);
    setFinished(false);
  };

  const q = questions[idx] || questions[0];

  const pick = (i: number) => {
    if (choice !== null) return;
    setChoice(i);
    if (i === q.answerIndex) setScore((s) => s + 20);
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      markGameWon("kuis", 30);
    } else {
      setIdx((i) => i + 1);
      setChoice(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-serif text-3xl text-tapisDeep">Kuis Budaya Lampung</h3>
          <p className="text-xs text-gray-600">10 soal acak dari {QUIZ_BANK.length} bank soal; tiap main lagi soalnya baru dan posisi jawaban diacak.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "mudah", "sedang", "sulit"] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => restart(lv)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize ${
                level === lv ? "bg-tapisDeep text-white" : "bg-ivory text-tapisDeep"
              }`}
            >
              {lv === "all" ? "Semua Level" : lv}
            </button>
          ))}
          <span className="px-3.5 py-1.5 rounded-full bg-tapisGoldSoft/40 text-tapisDeep text-xs font-bold">
            Skor: {score}
          </span>
        </div>
      </div>

      {finished ? (
        <div className="text-center py-8 space-y-3">
          <Trophy className="w-12 h-12 text-tapisGold mx-auto" />
          <h4 className="font-serif text-3xl text-tapisDeep">Kuis Selesai!</h4>
          <p className="text-sm text-gray-700">
            Skor akhir Anda: <strong>{score}</strong> dari {questions.length * 20} poin.
          </p>
          <button
            type="button"
            onClick={() => restart(level)}
            className="px-5 py-2.5 rounded-xl bg-tapisDeep text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-bold text-terracotta uppercase">
            Soal {idx + 1} / {questions.length} • Level {q.level}
          </p>
          <h4 className="text-lg sm:text-xl font-extrabold text-tapisDeep">{q.question}</h4>
          <div className="grid sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              let cls = "p-4 rounded-xl border text-left text-sm font-semibold min-h-[48px] ";
              if (choice === null) cls += "border-gray-200 hover:border-tapisGold bg-ivory/50 text-tapisDeep";
              else if (i === q.answerIndex) cls += "border-emerald-600 bg-emerald-50 text-emerald-900";
              else if (i === choice) cls += "border-rose-600 bg-rose-50 text-rose-900";
              else cls += "border-gray-200 text-gray-400";
              return (
                <button key={opt} type="button" disabled={choice !== null} onClick={() => pick(i)} className={cls}>
                  {opt}
                </button>
              );
            })}
          </div>
          {choice !== null && (
            <div className="p-4 rounded-xl bg-ivory border border-tapisDeep/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-gray-700">
                <strong>Pembahasan:</strong> {q.explanation}{" "}
                <Link href={`/budaya/${q.sourceSlug}`} className="underline text-tapisMaroon font-semibold">
                  Baca entri
                </Link>
              </p>
              <button
                type="button"
                onClick={next}
                className="px-4 py-2 rounded-xl bg-tapisDeep text-white text-xs font-bold shrink-0"
              >
                {idx + 1 >= questions.length ? "Lihat Hasil" : "Soal Berikutnya →"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== 2. TEBAK BUDAYA ==================== */
function GameTebakBudaya() {
  const [queue, setQueue] = useState(() => shuffle(TEBAK_BUDAYA_BANK));
  const [idx, setIdx] = useState(0);
  const [clueStep, setClueStep] = useState(1);
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<"idle" | "ok" | "skip">("idle");

  const item = queue[idx % queue.length];
  const potentialPts = clueStep === 1 ? 30 : clueStep === 2 ? 20 : 10;

  const checkGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || result !== "idle") return;
    const normGuess = guess.trim().toLowerCase();
    const normAns = item.answer.toLowerCase();
    if (normAns.includes(normGuess) || normGuess.includes(normAns.split(" ")[0])) {
      setScore((s) => s + potentialPts);
      setResult("ok");
      markGameWon("tebak", 25);
    } else if (clueStep < 3) {
      setClueStep((c) => c + 1);
    } else {
      setResult("skip");
    }
  };

  const nextItem = () => {
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(TEBAK_BUDAYA_BANK));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setClueStep(1);
    setGuess("");
    setResult("idle");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-serif text-3xl text-tapisDeep">Tebak Budaya</h3>
          <p className="text-xs text-gray-600">Tebak nama warisan budaya dari foto dan petunjuk bertahap. {TEBAK_BUDAYA_BANK.length} tantangan diacak tiap sesi.</p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-tapisGoldSoft/40 text-tapisDeep text-xs font-bold">
          Poin: {score}
        </span>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 rounded-xl overflow-hidden aspect-[4/3] bg-tapisDeep">
          <img src={item.image} alt="Petunjuk visual Tebak Budaya" className="w-full h-full object-cover" />
        </div>
        <div className="md:col-span-7 space-y-4">
          <div className="space-y-2">
            {item.clues.slice(0, clueStep).map((clue, i) => (
              <div key={i} className="p-3 rounded-xl bg-ivory border border-tapisDeep/10 text-xs sm:text-sm text-tapisDeep">
                <strong>Petunjuk {i + 1}:</strong> {clue}
              </div>
            ))}
          </div>

          {result === "idle" ? (
            <form onSubmit={checkGuess} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Ketik jawaban (mis. Kain Tapis, Seruit...)"
                className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-tapisDeep text-white text-xs font-bold">
                Tebak (+{potentialPts} poin)
              </button>
              {clueStep < 3 && (
                <button
                  type="button"
                  onClick={() => setClueStep((c) => c + 1)}
                  className="px-3.5 py-2.5 rounded-xl border border-tapisDeep/20 text-xs font-bold text-tapisDeep"
                >
                  Buka Petunjuk
                </button>
              )}
              <button
                type="button"
                onClick={() => setResult("skip")}
                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold text-gray-500 hover:underline"
              >
                Menyerah
              </button>
            </form>
          ) : (
            <div className="p-4 rounded-xl bg-ivory border border-tapisGold space-y-2">
              <p className="text-sm font-bold text-tapisDeep">
                {result === "ok" ? "Tepat Sekali!" : "Jawaban:"} {item.answer} ({item.region})
              </p>
              <p className="text-xs text-gray-700">{item.explanation}</p>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={nextItem}
                  className="px-4 py-2 rounded-xl bg-tapisDeep text-white text-xs font-bold"
                >
                  Tantangan Berikutnya →
                </button>
                <Link href={`/budaya/${item.sourceSlug}`} className="text-xs font-bold text-tapisMaroon self-center underline">
                  Lihat di Ensiklopedia
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. SUSUN AKSARA ==================== */
function GameSusunAksara() {
  const [queue, setQueue] = useState(() => shuffle(SUSUN_AKSARA_BANK));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<"idle" | "ok" | "bad">("idle");

  const item = queue[idx % queue.length];
  // Urutan keping target: huruf induk diselingi anak hurufnya.
  const target = useMemo(
    () =>
      item.parts
        ? item.parts.flatMap((part) => [part.base, ...(part.anak ?? []).map((a) => `anak:${a}`)])
        : item.syllables,
    [item]
  );
  const pool = useMemo(() => {
    const baseExtra = shuffle(AKSARA_20.filter((a) => !target.includes(a.id)))
      .slice(0, 3)
      .map((a) => a.id);
    const anakExtra = item.parts
      ? shuffle(ANAK_SURAT.filter((a) => !target.includes(`anak:${a.id}`)))
          .slice(0, 2)
          .map((a) => `anak:${a.id}`)
      : [];
    return shuffle([...target, ...baseExtra, ...anakExtra]);
  }, [item, target]);

  const tileInfo = (tile: string) => {
    if (tile.startsWith("anak:")) {
      const anak = ANAK_SURAT.find((a) => a.id === tile.slice(5));
      return anak
        ? { label: anak.nama, webp: anak.tileWebp, png: anak.tilePng, isAnak: true }
        : { label: tile, webp: "", png: "", isAnak: true };
    }
    const ch = AKSARA_20.find((a) => a.id === tile);
    return { label: tile.toUpperCase(), webp: ch?.tileWebp ?? "", png: ch?.tilePng ?? "", isAnak: false };
  };

  const togglePick = (poolIdx: number) => {
    if (status === "ok") return;
    setStatus("idle");
    if (picked.includes(poolIdx)) {
      setPicked((p) => p.filter((x) => x !== poolIdx));
    } else if (picked.length < target.length) {
      setPicked((p) => [...p, poolIdx]);
    }
  };

  const checkAnswer = () => {
    if (picked.map((i) => pool[i]).join("-") === target.join("-")) {
      setStatus("ok");
      markGameWon("susun", 30);
    } else {
      setStatus("bad");
    }
  };

  const next = () => {
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(SUSUN_AKSARA_BANK));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setPicked([]);
    setShowHint(false);
    setStatus("idle");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-serif text-3xl text-tapisDeep">Susun Aksara Ka-Ga-Nga</h3>
          <p className="text-xs text-gray-600">
            Susun huruf induk{item.parts ? " beserta anak hurufnya" : ""} untuk membentuk arti:{" "}
            <strong>{item.meaning}</strong> ({SUSUN_AKSARA_BANK.length} kata diacak tiap sesi)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="px-3.5 py-2 rounded-xl border border-tapisDeep/20 text-xs font-bold text-tapisDeep"
        >
          {showHint ? "Tutup Petunjuk" : "Petunjuk"}
        </button>
      </div>

      {showHint && (
        <p className="p-3 rounded-xl bg-ivory text-xs text-tapisMaroon font-semibold">
          Petunjuk: {item.hint} (Bacaan target: {item.word})
        </p>
      )}

      {/* Target slots */}
      <div className="flex flex-wrap items-center gap-2 p-4 rounded-xl bg-ivory border border-tapisDeep/10 min-h-[80px]">
        {picked.length === 0 ? (
          <span className="text-xs text-gray-500">
            Klik kepingan huruf induk{item.parts ? " dan anak huruf" : ""} di bawah sesuai urutan...
          </span>
        ) : (
          picked.map((poolIdx) => {
            const info = tileInfo(pool[poolIdx]);
            return (
              <button
                key={poolIdx}
                type="button"
                onClick={() => togglePick(poolIdx)}
                className={`px-3 py-2 rounded-xl text-white flex items-center gap-2 ${
                  info.isAnak ? "bg-terracotta" : "bg-tapisDeep"
                }`}
              >
                <span className="w-8 h-8 bg-ivory rounded-lg p-0.5 inline-block">
                  <AksaraTile webpSrc={info.webp} pngSrc={info.png} alt={`Keping ${info.label}`} />
                </span>
                <span className="text-xs font-bold">{info.label}</span>
              </button>
            );
          })
        )}
        <span className="text-xs text-gray-400 ml-auto">
          {picked.length} / {target.length} keping
        </span>
      </div>

      {/* Pool */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {pool.map((tile, poolIdx) => {
          const info = tileInfo(tile);
          const used = picked.includes(poolIdx);
          return (
            <button
              key={poolIdx}
              type="button"
              disabled={used}
              onClick={() => togglePick(poolIdx)}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-colors ${
                used
                  ? "opacity-35 bg-gray-100 border-gray-200"
                  : info.isAnak
                    ? "bg-orange-50 border-terracotta/40 hover:border-terracotta text-terracotta"
                    : "bg-white border-tapisDeep/20 hover:border-tapisGold text-tapisDeep"
              }`}
            >
              <span className="w-12 h-12 inline-block">
                <AksaraTile webpSrc={info.webp} pngSrc={info.png} alt={`Keping ${info.label}`} />
              </span>
              <span className="text-[11px] font-bold mt-1 text-center leading-tight">{info.label}</span>
              {info.isAnak && <span className="text-[9px] font-bold uppercase opacity-70">anak huruf</span>}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={checkAnswer}
          disabled={picked.length !== target.length}
          className="px-5 py-2.5 rounded-xl bg-tapisDeep text-white text-xs font-bold disabled:opacity-40"
        >
          Periksa Susunan
        </button>
        <button
          type="button"
          onClick={() => {
            setPicked([]);
            setStatus("idle");
          }}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700"
        >
          Kosongkan
        </button>
        {status === "ok" && (
          <div className="flex items-center gap-3 text-xs font-bold text-emerald-700">
            <span>Benar! {item.word} +30 XP</span>
            <button type="button" onClick={next} className="px-3 py-1.5 rounded-lg bg-tapisGold text-tapisDeep">
              Kata Berikutnya →
            </button>
          </div>
        )}
        {status === "bad" && (
          <span className="text-xs font-bold text-rose-700">Urutan belum tepat, coba susun ulang!</span>
        )}
      </div>
    </div>
  );
}

/* ==================== 4. PASANGKAN KATA ==================== */
function GamePasangKata() {
  const [subset, setSubset] = useState(() => shuffle(PASANG_KATA_BANK).slice(0, 6));
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState(false);

  const rightItems = useMemo(() => shuffle(subset), [subset]);

  const handleRightClick = (id: string) => {
    if (!selectedLeft || matchedIds.includes(id)) return;
    if (selectedLeft === id) {
      const next = [...matchedIds, id];
      setMatchedIds(next);
      setSelectedLeft(null);
      setWrongPair(false);
      if (next.length === subset.length) {
        markGameWon("pasang", 30);
      }
    } else {
      setWrongPair(true);
      setTimeout(() => setWrongPair(false), 600);
    }
  };

  const reset = () => {
    setSubset(shuffle(PASANG_KATA_BANK).slice(0, 6));
    setSelectedLeft(null);
    setMatchedIds([]);
    setWrongPair(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-serif text-3xl text-tapisDeep">Pasangkan Kata Bahasa Lampung</h3>
          <p className="text-xs text-gray-600">Pilih kosakata Lampung di kiri, lalu klik artinya di kanan. 6 pasangan acak dari {PASANG_KATA_BANK.length} kosakata tiap sesi.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-tapisGoldSoft/40 text-xs font-bold text-tapisDeep">
            {matchedIds.length} / {subset.length} Pasang
          </span>
          <button type="button" onClick={reset} className="p-2 rounded-lg border border-gray-200 text-xs font-bold">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {matchedIds.length === subset.length ? (
        <div className="text-center py-8 space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h4 className="font-serif text-3xl text-tapisDeep">Semua Pasangan Tepat (+30 XP)!</h4>
          <button type="button" onClick={reset} className="px-5 py-2.5 rounded-xl bg-tapisDeep text-white text-xs font-bold">
            Main Ulang
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase text-terracotta">Bahasa Lampung</p>
            {subset.map((item) => {
              const matched = matchedIds.includes(item.id);
              const selected = selectedLeft === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={matched}
                  onClick={() => setSelectedLeft(item.id)}
                  className={`w-full p-3.5 rounded-xl border text-left text-sm font-bold transition-colors ${
                    matched
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 opacity-70"
                      : selected
                      ? "bg-tapisDeep text-white border-tapisGold"
                      : "bg-ivory/70 border-gray-200 text-tapisDeep hover:border-tapisGold"
                  }`}
                >
                  {item.lampung}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase text-laut">Arti Bahasa Indonesia</p>
            {rightItems.map((item) => {
              const matched = matchedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={matched || !selectedLeft}
                  onClick={() => handleRightClick(item.id)}
                  className={`w-full p-3.5 rounded-xl border text-left text-sm font-semibold transition-colors ${
                    matched
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 opacity-70"
                      : wrongPair
                      ? "border-rose-400 bg-rose-50"
                      : "bg-white border-gray-200 text-tapisDeep hover:border-tapisGold disabled:opacity-60"
                  }`}
                >
                  {item.indo}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 5. PUZZLE BUDAYA ==================== */
function GamePuzzleBudaya() {
  const [imgIdx, setImgIdx] = useState(() => Math.floor(Math.random() * PUZZLE_IMAGES.length));
  const [choices] = useState(() => shuffle(PUZZLE_IMAGES).slice(0, 6));
  const [gridSize, setGridSize] = useState<3 | 4>(3);
  const total = gridSize * gridSize;
  const [tiles, setTiles] = useState<number[]>(() => makeShuffledTiles(9));
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [moves, setMoves] = useState(0);

  const solved = tiles.every((val, i) => val === i);
  const currentImg = PUZZLE_IMAGES[imgIdx];

  useEffect(() => {
    if (solved) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [solved]);

  useEffect(() => {
    if (solved && moves > 0) {
      markGameWon("puzzle", 35);
    }
  }, [solved, moves]);

  const resetPuzzle = (nextSize = gridSize, nextImg = imgIdx) => {
    setGridSize(nextSize);
    setImgIdx(nextImg);
    setTiles(makeShuffledTiles(nextSize * nextSize));
    setSelectedTile(null);
    setSeconds(0);
    setMoves(0);
  };

  const clickTile = (pos: number) => {
    if (solved) return;
    if (selectedTile === null) {
      setSelectedTile(pos);
      return;
    }
    if (selectedTile === pos) {
      setSelectedTile(null);
      return;
    }
    const next = [...tiles];
    [next[selectedTile], next[pos]] = [next[pos], next[selectedTile]];
    setTiles(next);
    setSelectedTile(null);
    setMoves((m) => m + 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-serif text-3xl text-tapisDeep">Puzzle Budaya Lampung</h3>
          <p className="text-xs text-gray-600">Klik dua kepingan gambar untuk menukar posisinya hingga utuh.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => resetPuzzle(3, imgIdx)}
            className={`px-3 py-1.5 rounded-full ${gridSize === 3 ? "bg-tapisDeep text-white" : "bg-ivory text-tapisDeep"}`}
          >
            3×3 (Mudah)
          </button>
          <button
            type="button"
            onClick={() => resetPuzzle(4, imgIdx)}
            className={`px-3 py-1.5 rounded-full ${gridSize === 4 ? "bg-tapisDeep text-white" : "bg-ivory text-tapisDeep"}`}
          >
            4×4 (Tantangan)
          </button>
          <span className="px-3 py-1.5 rounded-full bg-sand text-tapisDeep">
            Waktu: {seconds}d • Langkah: {moves}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7">
          <div
            className="grid gap-1 bg-tapisDeep p-1.5 rounded-xl max-w-md mx-auto aspect-square"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {tiles.map((tileIndex, pos) => {
              const row = Math.floor(tileIndex / gridSize);
              const col = tileIndex % gridSize;
              const isSel = selectedTile === pos;
              return (
                <button
                  key={`${pos}-${tileIndex}`}
                  type="button"
                  onClick={() => clickTile(pos)}
                  aria-label={`Potongan puzzle ${pos + 1}`}
                  className={`relative w-full h-full rounded overflow-hidden transition-transform ${
                    isSel ? "ring-2 ring-tapisGold scale-95" : ""
                  }`}
                  style={{
                    backgroundImage: `url(${currentImg.image})`,
                    backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                    backgroundPosition: `${(col / (gridSize - 1)) * 100}% ${(row / (gridSize - 1)) * 100}%`,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="md:col-span-5 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase text-terracotta mb-2">Gambar Referensi</p>
            <img
              src={currentImg.image}
              alt={currentImg.title}
              className="w-44 aspect-square object-cover rounded-xl border border-tapisDeep/15"
            />
            <p className="text-sm font-bold text-tapisDeep mt-2">{currentImg.title}</p>
            <p className="text-xs text-gray-500">{currentImg.region}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {choices.map((img) => { const i = PUZZLE_IMAGES.indexOf(img); return (
              <button
                key={img.id}
                type="button"
                onClick={() => resetPuzzle(gridSize, i)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  i === imgIdx ? "bg-tapisDeep text-white border-tapisDeep" : "border-gray-200 text-tapisDeep"
                }`}
              >
                {img.title.split(" ")[0]}
              </button>
            ); })}
          </div>

          {solved && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold">
              Puzzle tersusun sempurna dalam {seconds} detik &amp; {moves} langkah! (+35 XP)
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => resetPuzzle(gridSize, imgIdx)}
              className="px-4 py-2 rounded-xl bg-tapisDeep text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Acak Ulang ({total} keping)
            </button>
            <button
              type="button"
              onClick={() => resetPuzzle(gridSize, Math.floor(Math.random() * PUZZLE_IMAGES.length))}
              className="px-4 py-2 rounded-xl border border-tapisDeep/25 text-tapisDeep text-xs font-bold"
            >
              Gambar Acak ({PUZZLE_IMAGES.length} gambar)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function makeShuffledTiles(count: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, i) => v === i)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

/* ==================== 6. TEBAK WILAYAH ==================== */
function GameTebakWilayah() {
  const [queue, setQueue] = useState(() => shuffle(TEBAK_WILAYAH_BANK));
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const item = useMemo(() => shuffledOptions(queue[idx % queue.length]), [queue, idx]);

  const pick = (i: number) => {
    if (choice !== null) return;
    setChoice(i);
    if (i === item.answerIndex) {
      setScore((s) => s + 25);
      markGameWon("wilayah", 30);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-serif text-3xl text-tapisDeep">Tebak Wilayah Lampung</h3>
          <p className="text-xs text-gray-600">Kenali 15 kabupaten/kota melalui ciri khas geografis dan budayanya. {TEBAK_WILAYAH_BANK.length} petunjuk diacak tiap sesi.</p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-tapisGoldSoft/40 text-xs font-bold text-tapisDeep">
          Skor: {score}
        </span>
      </div>

      <div className="p-5 rounded-xl bg-ivory border border-tapisDeep/10">
        <p className="text-xs font-bold uppercase text-terracotta">Petunjuk Wilayah</p>
        <p className="text-base sm:text-lg font-bold text-tapisDeep mt-1 leading-relaxed">{item.clue}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {item.options.map((opt, i) => {
          let cls = "p-4 rounded-xl border text-left text-sm font-bold min-h-[48px] ";
          if (choice === null) cls += "border-gray-200 hover:border-tapisGold bg-white text-tapisDeep";
          else if (i === item.answerIndex) cls += "border-emerald-600 bg-emerald-50 text-emerald-900";
          else if (i === choice) cls += "border-rose-600 bg-rose-50 text-rose-900";
          else cls += "border-gray-200 text-gray-400";
          return (
            <button key={opt} type="button" disabled={choice !== null} onClick={() => pick(i)} className={cls}>
              {opt}
            </button>
          );
        })}
      </div>

      {choice !== null && (
        <div className="p-4 rounded-xl bg-ivory border border-tapisGold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-gray-700">
            <strong>Fakta Wilayah:</strong> {item.fact}{" "}
            <Link href={`/peta?wilayah=${item.regionId}`} className="underline text-tapisMaroon font-bold">
              Buka di Peta →
            </Link>
          </p>
          <button
            type="button"
            onClick={() => {
              if (idx + 1 >= queue.length) {
                setQueue(shuffle(TEBAK_WILAYAH_BANK));
                setIdx(0);
              } else {
                setIdx((i) => i + 1);
              }
              setChoice(null);
            }}
            className="px-4 py-2 rounded-xl bg-tapisDeep text-white text-xs font-bold shrink-0"
          >
            Wilayah Berikutnya →
          </button>
        </div>
      )}
    </div>
  );
}
