"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, PenTool, RefreshCw, Search, Sparkles, Volume2 } from "lucide-react";
import { AKSARA_20 } from "@/data/aksara";
import { QUIZ_BANK } from "@/data/games";
import { addXp } from "@/lib/progress";
import { AksaraTile } from "./AksaraTile";
import { TanyaLokaLogo } from "./TanyaLokaLogo";
import { useTanyaLoka } from "./TanyaLokaProvider";

export function HeroTanyaLokaButton() {
  const { openWithQuestion } = useTanyaLoka();
  return (
    <button
      type="button"
      onClick={() => openWithQuestion()}
      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/12 hover:bg-white/20 border border-tapisGold/50 text-tapisGoldSoft font-bold text-sm transition-all min-h-[46px]"
    >
      <TanyaLokaLogo className="w-5 h-5" />
      <span>Tanya Loka AI</span>
    </button>
  );
}

export function TanyaLokaHomeSection() {
  const { openWithQuestion } = useTanyaLoka();
  const [quickInput, setQuickInput] = useState("");

  const SUGGESTIONS = [
    "Apa makna Piil Pesenggiri?",
    "Apa perbedaan Pepadun dan Saibatin?",
    "Bagaimana sejarah kain Tapis?",
    "Apa itu Sekala Brak?",
    "Bagaimana cara membaca Aksara Lampung?",
    "Budaya apa yang berasal dari wilayah Pesisir Barat?",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openWithQuestion(quickInput.trim() || undefined);
    setQuickInput("");
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="rounded-2xl tapis-surface text-white border border-tapisGold/35 shadow-2xl overflow-hidden relative">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -right-12 -top-12 w-72 h-72 rounded-full bg-tapisGold/10 blur-2xl pointer-events-none"
        />
        <div className="grid lg:grid-cols-12 gap-8 items-center p-7 sm:p-10 lg:p-12 relative z-10">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-tapisGold/30">
              <TanyaLokaLogo className="w-5 h-5" />
              <span className="text-xs font-extrabold tracking-wide text-tapisGoldSoft">
                Tanya Loka • Asisten AI Budaya Lampung
              </span>
            </div>

            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] text-white">
              Temukan Cerita di Balik Budaya Lampung.
            </h2>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
              Mulai percakapan dengan Tanya Loka untuk mengenal tradisi, sejarah, bahasa, dan kekayaan budaya Lampung berdasarkan arsip terverifikasi tanpa perlu akun.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Tanya tentang budaya Lampung..."
                className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/25 text-white placeholder:text-white/65 text-sm min-h-[46px] focus:bg-white/15"
              />
              <button type="submit" className="btn-gold shrink-0">
                <TanyaLokaLogo tone="maroon-on-light" className="w-5 h-5" />
                <span>Mulai Tanya</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-black/20 rounded-2xl p-5 sm:p-6 border border-white/10">
            <p className="text-xs font-bold uppercase tracking-widest text-tapisGold mb-3">
              Pertanyaan Populer — Klik untuk Bertanya
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => openWithQuestion(q)}
                  className="group text-left p-3.5 rounded-xl bg-white/8 hover:bg-tapisGold hover:text-tapisDeep border border-white/15 hover:border-tapisGold transition-all text-xs font-semibold text-white flex items-center justify-between gap-2 min-h-[48px]"
                >
                  <span>{q}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HeroSearchBar() {
  const [q, setQ] = useState("");
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    router.push(trimmed ? `/cari?q=${encodeURIComponent(trimmed)}` : "/budaya");
  };

  return (
    <form onSubmit={submit} className="mt-7 max-w-lg">
      <label htmlFor="hero-search-input" className="sr-only">
        Cari budaya Lampung
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-tapisGoldSoft absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id="hero-search-input"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari tari, tapis, kuliner, atau wilayah..."
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/25 text-white placeholder:text-white/70 text-sm focus:bg-white/15"
          />
        </div>
        <button type="submit" className="btn-line-light !px-5">
          Cari
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-3 text-xs">
        <span className="text-white/70">Populer:</span>
        {[
          { label: "Kain Tapis", href: "/budaya/kain-tapis-lampung" },
          { label: "Tari Sigeh Penguten", href: "/budaya/tari-sigeh-penguten" },
          { label: "Seruit", href: "/budaya/seruit-dan-tradisi-nyeruit" },
          { label: "Aksara Ka-Ga-Nga", href: "/belajar" },
        ].map((tag) => (
          <Link
            key={tag.label}
            href={tag.href}
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            {tag.label}
          </Link>
        ))}
      </div>
    </form>
  );
}

function playTone(freq: number) {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Audio playback optional
  }
}

export function HomeDualInteractiveWidget() {
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [activeChar, setActiveChar] = useState(AKSARA_20[0]);

  const currentQuiz = QUIZ_BANK[quizIdx % QUIZ_BANK.length];
  const answered = selectedOpt !== null;
  const isCorrect = selectedOpt === currentQuiz.answerIndex;

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelectedOpt(idx);
    if (idx === currentQuiz.answerIndex) {
      addXp(15);
    }
  };

  const nextQuestion = () => {
    setSelectedOpt(null);
    setQuizIdx((prev) => (prev + 1) % QUIZ_BANK.length);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-stretch">
      {/* Mini Tebak Budaya */}
      <div className="rounded-2xl bg-white p-7 border border-tapisDeep/10 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tapisGoldSoft/40 text-tapisDeep text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-tapisMaroon" /> Coba Main: Kuis Cepat
            </span>
            <span className="text-xs font-semibold text-gray-500">Beranda • +15 XP</span>
          </div>
          <h3 className="text-xl font-extrabold text-tapisDeep mt-4 leading-snug">
            {currentQuiz.question}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-5">
            {currentQuiz.options.map((opt, idx) => {
              let cls =
                "px-4 py-3 rounded-xl border text-left text-sm font-semibold transition-colors min-h-[46px] ";
              if (!answered) {
                cls += "border-gray-200 bg-ivory/60 hover:border-tapisGold hover:bg-tapisGoldSoft/20 text-tapisDeep";
              } else if (idx === currentQuiz.answerIndex) {
                cls += "border-emerald-600 bg-emerald-50 text-emerald-900";
              } else if (idx === selectedOpt) {
                cls += "border-rose-600 bg-rose-50 text-rose-900";
              } else {
                cls += "border-gray-200 bg-gray-50 text-gray-500";
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => handleAnswer(idx)}
                  className={cls}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-gray-600 flex-1" aria-live="polite">
            {!answered
              ? "Pilih satu jawaban untuk mendapat +15 XP."
              : isCorrect
              ? `Tepat (+15 XP)! ${currentQuiz.explanation}`
              : `Kurang tepat. ${currentQuiz.explanation}`}
          </p>
          <button
            type="button"
            onClick={nextQuestion}
            className="text-xs font-bold text-tapisMaroon hover:text-tapisDeep inline-flex items-center gap-1.5 shrink-0 min-h-[36px]"
          >
            <span>Soal Lain</span>
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Aksara Spotlight */}
      <div className="rounded-2xl tapis-surface text-white p-7 shadow-lg flex flex-col justify-between border border-tapisGold/25">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-tapisGoldSoft text-xs font-bold">
              <PenTool className="w-3.5 h-3.5" /> Aksara Lampung (Had Lappung)
            </span>
            <h3 className="text-2xl font-extrabold mt-3">Kenali 20 Huruf Induk</h3>
            <p className="text-sm text-white/80 mt-1">
              Klik huruf di bawah untuk melihat bentuk asli Ka-Ga-Nga.
            </p>
          </div>
          <Link
            href="/belajar#aksara"
            className="px-3.5 py-2 rounded-xl bg-tapisGold text-tapisDeep text-xs font-bold hover:bg-tapisGoldSoft transition-colors shrink-0 min-h-[40px] flex items-center"
          >
            Buka Lab Tulis
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 my-5">
          {AKSARA_20.slice(0, 5).map((ch) => {
            const selected = activeChar.id === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setActiveChar(ch);
                  playTone(260 + ch.urutan * 18);
                }}
                className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-center min-h-[92px] ${
                  selected
                    ? "bg-tapisGold text-tapisDeep border-tapisGold shadow-md"
                    : "bg-white/10 border-white/20 text-white hover:bg-white/15"
                }`}
              >
                <div className="w-12 h-12">
                  <AksaraTile
                    webpSrc={ch.tileWebp}
                    pngSrc={ch.tilePng}
                    alt={`Huruf induk Aksara Lampung: ${ch.latin}`}
                  />
                </div>
                <span className="text-xs font-bold mt-1 uppercase">{ch.latin}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/85 pt-3 border-t border-white/15">
          <span className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-tapisGold" />
            Huruf ke-{activeChar.urutan}: <strong>{activeChar.latin.toUpperCase()}</strong> (kunci font: <code>{activeChar.kunciFont}</code>)
          </span>
          <Link href="/belajar" className="font-bold text-tapisGoldSoft hover:underline">
            Lihat semua 20 huruf →
          </Link>
        </div>
      </div>
    </div>
  );
}
