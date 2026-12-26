"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eraser,
  Eye,
  Grid,
  Languages,
  MessageSquare,
  PenTool,
  RotateCcw,
  Undo2,
  Volume2,
  Copy,
} from "lucide-react";
import {
  AKSARA_20,
  ANAK_SURAT,
  CONVERSATION_DIALOGS,
  KAMUS_DATA,
  LEARNING_STEPS,
} from "@/data/aksara";
import { loadProgress, saveProgress } from "@/lib/progress";
import { AksaraTile } from "@/components/AksaraTile";
import { TransliteratorAksara } from "@/components/TransliteratorAksara";
import { TanyaLokaLogo } from "@/components/TanyaLokaLogo";
import { useTanyaLoka } from "@/components/TanyaLokaProvider";

type BelajarTab = "dialek" | "aksara" | "kanvas";

const audioFileCache = new Map<string, boolean>();
async function speakLampungWord(id: string, dialect: "a" | "o", text: string) {
  const src = `/assets/audio/kamus/${id}-${dialect}.mp3`;
  let exists = audioFileCache.get(src);
  if (exists === undefined) {
    try {
      const res = await fetch(src, { method: "HEAD" });
      exists = res.ok;
    } catch {
      exists = false;
    }
    audioFileCache.set(src, exists);
  }
  if (exists) {
    new Audio(src).play().catch(() => speakLampung(text));
  } else {
    speakLampung(text);
  }
}

function speakLampung(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const clean = text
    .split("/")[0]
    .trim()
    .replace(/gh/gi, "g")
    .replace(/kh/gi, "h")
    .replace(/é/g, "e");
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = "id-ID";
  utter.rate = 0.82;
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.lang.toLowerCase().startsWith("id"));
  if (voice) utter.voice = voice;
  window.speechSynthesis.speak(utter);
}

function speakOrTone(text: string, freq = 440) {
  if (typeof window === "undefined") return;
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "id-ID";
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }
  } catch {
    // fallback
  }
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.23);
  } catch {
    // ignore
  }
}

export default function BelajarPage() {
  const { openWithQuestion } = useTanyaLoka();

  const [activeTab, setActiveTab] = useState<BelajarTab>("aksara");
  const [tileTradition, setTileTradition] = useState<"font" | "foto">("font");

  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [practicedLetters, setPracticedLetters] = useState<string[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [showGuide, setShowGuide] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [brushSize, setBrushSize] = useState<number>(7);
  const [brushColor, setBrushColor] = useState<string>("#2B0C10");
  const [strokes, setStrokes] = useState<{ pts: { x: number; y: number }[]; color: string; size: number }[]>([]);
  const [doneBanner, setDoneBanner] = useState(false);

  const [kamusQuery, setKamusQuery] = useState("");
  const [kamusCat, setKamusCat] = useState<string>("all");
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const contohKalimat = (word: string) => {
    const w = word.split("/")[0].trim().toLowerCase();
    for (const dialog of CONVERSATION_DIALOGS) {
      for (const line of dialog.lines) {
        if (line.lampung.toLowerCase().includes(w)) return line;
      }
    }
    return null;
  };

  // Mini reading quiz
  const [readQuizIdx, setReadQuizIdx] = useState(0);
  const [readChoice, setReadChoice] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const prog = loadProgress();
    setCompletedSteps(prog.completedSteps);
    setPracticedLetters(prog.practicedLetters);
  }, []);

  const activeChar = AKSARA_20[activeIdx];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const stroke of strokes) {
      if (stroke.pts.length === 0) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.beginPath();
      ctx.moveTo(stroke.pts[0].x, stroke.pts[0].y);
      for (let i = 1; i < stroke.pts.length; i++) {
        ctx.lineTo(stroke.pts[i].x, stroke.pts[i].y);
      }
      ctx.stroke();
    }
  }, [strokes, activeIdx, activeTab]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    currentStrokeRef.current = [pt];
    setStrokes((prev) => [...prev, { pts: [pt], color: brushColor, size: brushSize }]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCanvasPoint(e);
    currentStrokeRef.current.push(pt);
    setStrokes((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (last) {
        next[next.length - 1] = { ...last, pts: [...currentStrokeRef.current] };
      }
      return next;
    });
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleCompletePractice = () => {
    const prog = loadProgress();
    const already = prog.practicedLetters.includes(activeChar.id);
    const nextLetters = already
      ? prog.practicedLetters
      : [...prog.practicedLetters, activeChar.id];
    saveProgress({
      ...prog,
      xp: prog.xp + (already ? 2 : 10),
      practicedLetters: nextLetters,
    });
    setPracticedLetters(nextLetters);
    setDoneBanner(true);
    setTimeout(() => setDoneBanner(false), 1100);
  };

  const toggleStep = (stepId: number) => {
    const prog = loadProgress();
    const exists = prog.completedSteps.includes(stepId);
    const nextSteps = exists
      ? prog.completedSteps.filter((id) => id !== stepId)
      : [...prog.completedSteps, stepId];
    saveProgress({
      ...prog,
      xp: exists ? prog.xp : prog.xp + 20,
      completedSteps: nextSteps,
    });
    setCompletedSteps(nextSteps);
  };

  const resetLearnProgress = () => {
    const prog = loadProgress();
    saveProgress({ ...prog, completedSteps: [], practicedLetters: [] });
    setCompletedSteps([]);
    setPracticedLetters([]);
  };

  const kamusCategories = useMemo(
    () => Array.from(new Set(KAMUS_DATA.map((k) => k.category))),
    []
  );

  const filteredKamus = useMemo(() => {
    const q = kamusQuery.trim().toLowerCase();
    return KAMUS_DATA.filter((k) => {
      if (kamusCat !== "all" && k.category !== kamusCat) return false;
      if (!q) return true;
      return `${k.indonesia} ${k.dialekA} ${k.dialekO}`.toLowerCase().includes(q);
    });
  }, [kamusQuery, kamusCat]);

  const readQuizChar = AKSARA_20[(readQuizIdx * 3) % AKSARA_20.length];
  const readQuizOpts = useMemo(() => {
    const base = [
      readQuizChar.latin,
      AKSARA_20[(readQuizIdx * 3 + 2) % AKSARA_20.length].latin,
      AKSARA_20[(readQuizIdx * 3 + 5) % AKSARA_20.length].latin,
      AKSARA_20[(readQuizIdx * 3 + 8) % AKSARA_20.length].latin,
    ];
    return [...new Set(base)].sort();
  }, [readQuizChar.latin, readQuizIdx]);

  const stepPercent = Math.round((completedSteps.length / LEARNING_STEPS.length) * 100);

  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header & Progress */}
        <div className="rounded-2xl tapis-surface text-white p-7 sm:p-9 shadow-lg border border-tapisGold/25">
          <div className="grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-tapisGold">
                Modul Pembelajaran Interaktif • 3 Tab Fokus
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl mt-1.5">
                Belajar Bahasa &amp; Aksara Lampung
              </h1>
              <p className="text-sm text-white/85 mt-2.5 max-w-xl leading-relaxed">
                Pelajari Dialek A (Api) dan Dialek O (Nyow), kuasai 20 huruf induk Ka-Ga-Nga serta 12 anak huruf asli, dan berlatih menulis di kanvas bertema kulit kayu <em>Kaghas</em>.
              </p>
              <button
                type="button"
                onClick={() =>
                  openWithQuestion("Jelaskan cara membedakan Dialek A dan Dialek O serta fungsi Anak Huruf Aksara Lampung")
                }
                className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-tapisGold/40 text-xs font-bold text-tapisGoldSoft transition-colors"
              >
                <TanyaLokaLogo className="w-4 h-4" />
                <span>Tanya Loka Materi Ini</span>
              </button>
            </div>

            <div className="md:col-span-5 bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/15">
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>Progres Jalur Belajar</span>
                <span className="text-tapisGoldSoft">
                  {completedSteps.length} / {LEARNING_STEPS.length} Langkah ({stepPercent}%)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-black/30 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-tapisGold to-tapisGoldSoft rounded-full transition-all duration-500"
                  style={{ width: `${stepPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-3 text-[11px] text-white/75">
                <span>{practicedLetters.length}/20 huruf dilatih di kanvas</span>
                <button
                  type="button"
                  onClick={resetLearnProgress}
                  className="underline hover:text-white inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky 3-Tab Switcher */}
        <div
          role="tablist"
          aria-label="Navigasi tiga tab pembelajaran"
          className="sticky top-[74px] z-30 bg-ivory/95 backdrop-blur-md py-2 border-b border-tapisDeep/12 flex flex-wrap gap-2"
        >
          {[
            { id: "dialek" as const, num: "Tab 1", label: "Bahasa & Dialek A/O", icon: <Languages className="w-4 h-4" /> },
            { id: "aksara" as const, num: "Tab 2", label: "Mengenal Aksara & Anak Huruf", icon: <BookOpen className="w-4 h-4" /> },
            { id: "kanvas" as const, num: "Tab 3", label: "Kanvas Kaghas & Bagan", icon: <PenTool className="w-4 h-4" /> },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center justify-center gap-2 min-h-[44px] ${
                  active
                    ? "bg-tapisDeep text-tapisGoldSoft shadow-md border border-tapisGold/40"
                    : "bg-white text-tapisDeep border border-tapisDeep/15 hover:border-tapisGold"
                }`}
              >
                {tab.icon}
                <span className="hidden md:inline opacity-75">{tab.num}:</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: BAHASA & DIALEK ================= */}
        {activeTab === "dialek" && (
          <div className="space-y-8 animate-drawer-in">
            {/* Pengenalan Dialek A & Dialek O */}
            <section className="grid lg:grid-cols-2 gap-6">
              <div className="saibatin-surface text-white rounded-2xl p-6 sm:p-7 border-t-4 border-t-[#CBD5E1] shadow-md">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#CBD5E1]">
                  Dialek A (Api) • Pesisir &amp; Sebagian Way Kanan
                </span>
                <h2 className="font-serif text-3xl mt-1.5">Bahasa Lampung Dialek Api</h2>
                <p className="text-sm text-white/85 mt-2 leading-relaxed">
                  Ditandai akhiran vokal <strong>-a / -i</strong> pada kata-kata kunci (mis. <em>Api</em> untuk &ldquo;apa&rdquo;, <em>Niku</em> untuk &ldquo;kamu&rdquo;, <em>Lamban</em> untuk &ldquo;rumah&rdquo;). Banyak dituturkan di Lampung Selatan, Pesawaran, Tanggamus, Lampung Barat, Pesisir Barat, serta sebagian Way Kanan dan Pubian.
                </p>
              </div>
              <div className="tapis-surface text-white rounded-2xl p-6 sm:p-7 border-t-4 border-t-tapisGold shadow-md">
                <span className="text-[11px] font-bold uppercase tracking-widest text-tapisGold">
                  Dialek O (Nyow) • Pedalaman &amp; Dataran Tengah
                </span>
                <h2 className="font-serif text-3xl mt-1.5">Bahasa Lampung Dialek Nyow</h2>
                <p className="text-sm text-white/85 mt-2 leading-relaxed">
                  Ditandai perubahan vokal akhir menuju bunyi <strong>-o</strong> (mis. <em>Nyo</em> untuk &ldquo;apa&rdquo;, <em>Limo</em> untuk &ldquo;lima&rdquo;, <em>Nuwo</em> untuk &ldquo;rumah&rdquo;). Banyak dituturkan masyarakat adat Pepadun di Lampung Tengah, Lampung Utara, Tulang Bawang, Tubaba, Mesuji, dan Metro.
                </p>
              </div>
            </section>

            {/* Percakapan Sederhana */}
            <section className="grid md:grid-cols-2 gap-6">
              {CONVERSATION_DIALOGS.map((dlg) => (
                <div key={dlg.title} className="bg-white rounded-2xl p-6 border border-tapisDeep/10 shadow-sm">
                  <div className="flex items-center gap-2 text-terracotta text-xs font-bold uppercase tracking-wider">
                    <MessageSquare className="w-4 h-4" /> Percakapan Sederhana
                  </div>
                  <h3 className="font-serif text-2xl text-tapisDeep mt-1">{dlg.title}</h3>
                  <p className="text-xs text-gray-500 mb-4">{dlg.dialectNote}</p>
                  <div className="space-y-3">
                    {dlg.lines.map((line, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-ivory/70 border border-tapisDeep/10">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-tapisMaroon uppercase">
                            {line.speaker}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakOrTone(line.lampung, 440)}
                            aria-label={`Putar kalimat ${line.lampung}`}
                            className="p-1.5 rounded-lg text-tapisDeep hover:text-terracotta hover:bg-sand/50 min-h-[34px]"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-tapisDeep mt-0.5">{line.lampung}</p>
                        <p className="text-xs text-gray-600 mt-0.5 italic">{line.indo}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* Kamus Mini */}
            <section id="kamus" className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-serif text-3xl text-tapisDeep">Kamus Mini Bahasa Lampung</h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {KAMUS_DATA.length} kosakata Dialek A (Api) dan Dialek O (Nyow). Klik tombol A atau O untuk mendengar pelafalannya.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Filter kategori kamus"
                    value={kamusCat}
                    onChange={(e) => setKamusCat(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-ivory/70 border border-gray-200 text-xs font-semibold min-h-[40px]"
                  >
                    <option value="all">Semua Topik</option>
                    {kamusCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="search"
                    aria-label="Cari kata di kamus"
                    value={kamusQuery}
                    onChange={(e) => setKamusQuery(e.target.value)}
                    placeholder="Cari kata Indonesia / Lampung..."
                    className="px-3.5 py-2 rounded-xl bg-ivory/70 border border-gray-200 text-sm w-full sm:w-56 min-h-[40px]"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                      <th className="py-3 px-3">Bahasa Indonesia</th>
                      <th className="py-3 px-3">Dialek A (Api)</th>
                      <th className="py-3 px-3">Dialek O (Nyow)</th>
                      <th className="py-3 px-3">Topik</th>
                      <th className="py-3 px-3 text-right">Audio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredKamus.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-sm text-gray-500">
                          Kata tidak ditemukan di kamus. Coba kata lain.
                        </td>
                      </tr>
                    )}
                    {filteredKamus.map((row) => (
                      <tr key={row.id} className="hover:bg-ivory/50">
                        <td className="py-3 px-3 font-semibold text-tapisDeep">
                          {row.indonesia}
                          {contohKalimat(row.dialekA) && (
                            <span className="block text-[11px] font-normal text-gray-500 mt-0.5">
                              Contoh: “{contohKalimat(row.dialekA)?.lampung}” — {contohKalimat(row.dialekA)?.indo}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-laut font-semibold">{row.dialekA}</td>
                        <td className="py-3 px-3 text-terracotta font-semibold">{row.dialekO}</td>
                        <td className="py-3 px-3 text-xs text-gray-500">{row.category}</td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(`${row.dialekA} = ${row.indonesia}`).catch(() => undefined);
                              setCopiedWord(row.id);
                              setTimeout(() => setCopiedWord(null), 1800);
                            }}
                            aria-label={`Salin kata ${row.dialekA}`}
                            title="Salin kata"
                            className="px-2 py-1.5 rounded-lg bg-ivory hover:bg-sand text-tapisDeep text-[11px] font-bold inline-flex items-center gap-1 mr-1"
                          >
                            {copiedWord === row.id ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => speakLampungWord(row.id, "a", row.dialekA)}
                            aria-label={`Dengar pelafalan Dialek A: ${row.dialekA}`}
                            title={`Dengar Dialek A: ${row.dialekA}`}
                            className="px-2 py-1.5 rounded-lg bg-ivory hover:bg-sand text-laut text-[11px] font-bold inline-flex items-center gap-1 mr-1"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> A
                          </button>
                          <button
                            type="button"
                            onClick={() => speakLampungWord(row.id, "o", row.dialekO)}
                            aria-label={`Dengar pelafalan Dialek O: ${row.dialekO}`}
                            title={`Dengar Dialek O: ${row.dialekO}`}
                            className="px-2 py-1.5 rounded-lg bg-ivory hover:bg-sand text-terracotta text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> O
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: AKSARA & 12 ANAK HURUF ================= */}
        {activeTab === "aksara" && (
          <div className="space-y-8 animate-drawer-in">
            <TransliteratorAksara />
            {/* 20 Huruf Induk + Sakelar Bentuk Font vs Foto Tabel */}
            <section id="aksara" className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm scroll-mt-24">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-serif text-3xl text-tapisDeep">
                    20 Huruf Induk (Kelabai Surat • Ka-Ga-Nga)
                  </h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Pilih tradisi visual secara terpisah: bentuk kursif manuskrip (<em>Aksara Lampung Unila v2</em>) atau bentuk cetak foto tabel standar.
                  </p>
                </div>

                {/* Strict single-tradition toggle (do not mix in one grid!) */}
                <div className="inline-flex p-1 rounded-xl bg-ivory border border-tapisDeep/15 self-start">
                  <button
                    type="button"
                    onClick={() => setTileTradition("font")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      tileTradition === "font"
                        ? "bg-tapisDeep text-tapisGoldSoft"
                        : "text-tapisDeep hover:bg-sand/50"
                    }`}
                  >
                    Bentuk Font (Kursif)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTileTradition("foto")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      tileTradition === "foto"
                        ? "bg-tapisDeep text-tapisGoldSoft"
                        : "text-tapisDeep hover:bg-sand/50"
                    }`}
                  >
                    Bentuk Foto (Cetak)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
                {AKSARA_20.map((ch, idx) => {
                  const isActive = idx === activeIdx;
                  const isPracticed = practicedLetters.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setActiveIdx(idx);
                        setStrokes([]);
                        speakOrTone(ch.latin, 260 + ch.urutan * 18);
                      }}
                      className={`relative p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center min-h-[104px] ${
                        isActive
                          ? "bg-tapisDeep text-white border-tapisGold shadow-md"
                          : "bg-ivory/60 border-gray-200 text-tapisDeep hover:border-tapisGold"
                      }`}
                    >
                      {isPracticed && (
                        <span
                          className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-tapisGold"
                          title="Sudah dilatih"
                        />
                      )}
                      <div className="w-12 h-12 rounded-lg overflow-hidden">
                        <AksaraTile
                          webpSrc={tileTradition === "font" ? ch.tileWebp : ch.photoWebp}
                          pngSrc={tileTradition === "font" ? ch.tilePng : ch.photoJpg}
                          alt={`Huruf induk Aksara Lampung (${tileTradition}): ${ch.latin}`}
                        />
                      </div>
                      <span className="text-xs font-bold uppercase mt-1.5">{ch.latin}</span>
                      <span className="text-[10px] opacity-70">kunci: {ch.kunciFont}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Character Bar -> Jump directly to Tab 3 Canvas */}
              <div className="mt-5 p-4 rounded-xl bg-ivory border border-tapisDeep/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 shrink-0">
                    <AksaraTile
                      webpSrc={tileTradition === "font" ? activeChar.tileWebp : activeChar.photoWebp}
                      pngSrc={tileTradition === "font" ? activeChar.tilePng : activeChar.photoJpg}
                      alt={`Huruf aktif: ${activeChar.latin}`}
                    />
                  </div>
                  <div>
                    <p className="font-serif text-2xl text-tapisDeep leading-none">
                      Huruf &ldquo;{activeChar.latin.toUpperCase()}&rdquo; (Urutan #{activeChar.urutan})
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Tombol font sumber: <code>{activeChar.kunciFont}</code> • Status: {activeChar.status}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("kanvas")}
                  className="px-4 py-2.5 rounded-xl bg-tapisDeep text-tapisGoldSoft text-xs font-bold hover:bg-tapisMaroon transition-colors inline-flex items-center gap-2 min-h-[42px]"
                >
                  <PenTool className="w-4 h-4" />
                  <span>Latih di Kanvas Kaghas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>

            {/* 12 Anak Huruf + Latihan Membaca */}
            <section className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm">
                <h2 className="font-serif text-3xl text-tapisDeep">12 Anak Huruf Aksara Lampung</h2>
                <p className="text-xs text-gray-600 mt-1 mb-5">
                  Setiap huruf induk bervokal dasar /-a/. Ke-12 anak huruf di bawah ditampilkan pada contoh huruf dasar &ldquo;ka&rdquo;.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {ANAK_SURAT.map((an) => (
                    <div
                      key={an.id}
                      className="p-4 rounded-xl bg-ivory/70 border border-tapisDeep/10 flex items-start gap-3"
                    >
                      <div className="w-16 h-16 shrink-0">
                        <AksaraTile
                          webpSrc={an.tileWebp}
                          pngSrc={an.tilePng}
                          alt={`Anak huruf ${an.nama} pada contoh suku kata ${an.contohBaca}`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <h3 className="font-bold text-sm text-tapisDeep">{an.nama}</h3>
                          <span className="px-2 py-0.5 rounded-full bg-sand text-[10px] font-bold text-tapisMaroon">
                            Tombol: {an.urutanTombolPadaKa}
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 mt-1 leading-relaxed">{an.fungsi}</p>
                        <p className="text-[11px] font-semibold text-terracotta mt-1">
                          Contoh baca: {an.contohBaca}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latihan Membaca Cepat */}
              <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-tapisDeep/10 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-terracotta flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Latihan Membaca Aksara
                  </span>
                  <h3 className="font-serif text-2xl text-tapisDeep mt-1">Tebak Bunyi Huruf Induk</h3>
                  <div className="my-5 p-5 rounded-xl bg-ivory border border-tapisDeep/10 flex items-center justify-center">
                    <div className="w-28 h-28">
                      <AksaraTile
                        webpSrc={readQuizChar.tileWebp}
                        pngSrc={readQuizChar.tilePng}
                        alt={`Huruf induk Aksara Lampung untuk kuis tebak bunyi`}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {readQuizOpts.map((opt, idx) => {
                      const chosen = readChoice !== null;
                      const isAns = opt === readQuizChar.latin;
                      let cls = "py-2.5 px-3 rounded-xl border text-sm font-bold uppercase min-h-[44px] ";
                      if (!chosen) cls += "border-gray-200 hover:border-tapisGold bg-white text-tapisDeep";
                      else if (isAns) cls += "border-emerald-600 bg-emerald-50 text-emerald-900";
                      else if (idx === readChoice) cls += "border-rose-600 bg-rose-50 text-rose-900";
                      else cls += "border-gray-200 text-gray-400";

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={chosen}
                          onClick={() => setReadChoice(idx)}
                          className={cls}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReadChoice(null);
                    setReadQuizIdx((i) => i + 1);
                  }}
                  className="mt-5 w-full py-2.5 rounded-xl bg-tapisDeep text-white text-xs font-bold hover:bg-tapisMaroon min-h-[42px]"
                >
                  Soal Membaca Berikutnya →
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 3: KANVAS KAGHAS & BAGAN REFERENSI ================= */}
        {activeTab === "kanvas" && (
          <div className="space-y-8 animate-drawer-in">
            <section className="grid lg:grid-cols-12 gap-8 items-start">
              {/* Quick Letter Picker for Canvas */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-tapisDeep/10 shadow-sm space-y-4">
                <div>
                  <h2 className="font-serif text-3xl text-tapisDeep">Pilih Huruf untuk Dilatih</h2>
                  <p className="text-xs text-gray-600 mt-1">
                    Klik salah satu dari 20 huruf Ka-Ga-Nga untuk menampilkan panduan ubin font pada kanvas Kaghas.
                  </p>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {AKSARA_20.map((ch, idx) => {
                    const isActive = idx === activeIdx;
                    const practiced = practicedLetters.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setActiveIdx(idx);
                          setStrokes([]);
                          speakOrTone(ch.latin, 260 + ch.urutan * 18);
                        }}
                        className={`relative p-2 rounded-xl border text-center flex flex-col items-center transition-all ${
                          isActive
                            ? "bg-tapisDeep text-white border-tapisGold shadow"
                            : "bg-ivory/70 border-gray-200 text-tapisDeep hover:border-tapisGold"
                        }`}
                      >
                        {practiced && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-tapisGold" />
                        )}
                        <div className="w-9 h-9">
                          <AksaraTile
                            webpSrc={ch.tileWebp}
                            pngSrc={ch.tilePng}
                            alt={`Pilih huruf ${ch.latin}`}
                          />
                        </div>
                        <span className="text-[11px] font-bold uppercase mt-1">{ch.latin}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Kaghas-Inspired Writing Canvas */}
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-tapisDeep/10 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-terracotta">
                      Kanvas Kulit Kayu Kaghas
                    </span>
                    <h3 className="font-serif text-3xl text-tapisDeep">
                      Huruf: {activeChar.latin.toUpperCase()}{" "}
                      <span className="text-base font-sans text-gray-500">
                        (kunci font: <code>{activeChar.kunciFont}</code>)
                      </span>
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakOrTone(activeChar.latin, 260 + activeChar.urutan * 18)}
                    aria-label="Dengar bunyi huruf"
                    className="p-2.5 rounded-xl bg-tapisDeep text-tapisGold hover:bg-tapisMaroon transition-colors min-h-[42px]"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Brush Controls */}
                <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-ivory border border-tapisDeep/10 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-gray-600">Ukuran:</span>
                    {[
                      { label: "Tipis", val: 4 },
                      { label: "Sedang", val: 7 },
                      { label: "Tebal", val: 11 },
                    ].map((b) => (
                      <button
                        key={b.val}
                        type="button"
                        onClick={() => setBrushSize(b.val)}
                        className={`px-2.5 py-1 rounded-lg font-bold ${
                          brushSize === b.val
                            ? "bg-tapisDeep text-white"
                            : "bg-white border border-gray-200 text-tapisDeep"
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-gray-600">Tinta:</span>
                    {[
                      { name: "Marun Tapis", hex: "#2B0C10" },
                      { name: "Hitam Arang", hex: "#1F2421" },
                      { name: "Merah Terakota", hex: "#8E2A2F" },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={`Pilih warna tinta ${c.name}`}
                        onClick={() => setBrushColor(c.hex)}
                        className={`w-6 h-6 rounded-full border-2 ${
                          brushColor === c.hex ? "border-tapisGold scale-110" : "border-white shadow-xs"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Drawing Surface */}
                <div className="relative border-2 border-dashed border-tapisDeep/25 rounded-xl kaghas-paper overflow-hidden aspect-[16/10]">
                  {showGrid && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none opacity-45"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, rgba(90,22,29,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(90,22,29,0.12) 1px, transparent 1px)",
                        backgroundSize: "48px 48px",
                      }}
                    />
                  )}
                  {showGuide && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 p-4">
                      <div className="w-44 h-44 sm:w-52 sm:h-52">
                        <AksaraTile
                          webpSrc={activeChar.tileWebp}
                          pngSrc={activeChar.tilePng}
                          alt={`Panduan huruf induk ${activeChar.latin}`}
                        />
                      </div>
                    </div>
                  )}
                  <canvas
                    ref={canvasRef}
                    width={640}
                    height={400}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    aria-label="Kanvas latihan menulis aksara Lampung"
                    className="relative z-10 w-full h-full touch-none cursor-crosshair"
                  />
                  {strokes.length === 0 && (
                    <span className="absolute bottom-2.5 inset-x-0 text-center text-xs text-tapisDeep/65 font-semibold pointer-events-none">
                      Tulis di atas tekstur Kaghas menggunakan mouse atau sentuhan jari
                    </span>
                  )}
                  {doneBanner && (
                    <div className="absolute inset-0 z-20 bg-tapisDeep/85 text-tapisGold flex flex-col items-center justify-center">
                      <CheckCircle2 className="w-12 h-12" />
                      <span className="text-sm font-bold mt-1">Tercatat! +10 XP</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                  <span>{strokes.length} goresan • {practicedLetters.length}/20 huruf dilatih</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setStrokes((s) => s.slice(0, -1))}
                      className="px-3 py-2 rounded-lg border border-tapisDeep/25 font-bold text-tapisDeep hover:bg-ivory inline-flex items-center gap-1.5 min-h-[40px]"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> Urungkan
                    </button>
                    <button
                      type="button"
                      onClick={() => setStrokes([])}
                      className="px-3 py-2 rounded-lg border border-tapisDeep/25 font-bold text-tapisDeep hover:bg-ivory inline-flex items-center gap-1.5 min-h-[40px]"
                    >
                      <Eraser className="w-3.5 h-3.5" /> Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGuide((g) => !g)}
                      aria-pressed={showGuide}
                      className="px-3 py-2 rounded-lg border border-tapisDeep/25 font-bold text-tapisDeep hover:bg-ivory inline-flex items-center gap-1.5 min-h-[40px]"
                    >
                      <Eye className="w-3.5 h-3.5" /> {showGuide ? "Sembunyikan Contoh" : "Contoh"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGrid((g) => !g)}
                      aria-pressed={showGrid}
                      className="px-3 py-2 rounded-lg border border-tapisDeep/25 font-bold text-tapisDeep hover:bg-ivory inline-flex items-center gap-1.5 min-h-[40px]"
                    >
                      <Grid className="w-3.5 h-3.5" /> {showGrid ? "Garis Bantu" : "Polos"}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCompletePractice}
                    className="flex-1 py-3 px-4 rounded-xl bg-tapisDeep text-white text-xs font-bold hover:bg-tapisMaroon inline-flex items-center justify-center gap-2 min-h-[46px]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-tapisGold" /> Selesai Latihan Huruf Ini (+10 XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIdx((i) => (i + 1) % AKSARA_20.length);
                      setStrokes([]);
                    }}
                    aria-label="Huruf berikutnya"
                    className="p-3 rounded-xl border border-tapisDeep/25 text-tapisDeep hover:bg-ivory min-h-[46px]"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Bagan Referensi Tabel Standar & Tata Letak Papan Ketik */}
            <section className="grid md:grid-cols-2 gap-6">
              <figure className="bg-white rounded-2xl p-5 border border-tapisDeep/10 shadow-sm">
                <img
                  src="/assets/aksara/foto-bagan/aksara-lampung-1.jpg"
                  alt="Foto tabel standar 20 huruf induk Aksara Lampung oleh Dr. Eng. Admi Syarif"
                  loading="lazy"
                  className="w-full rounded-xl object-contain bg-ivory border border-tapisDeep/10"
                />
                <figcaption className="mt-3 text-xs text-gray-600 leading-relaxed">
                  <strong>Bagan Tabel Standar Induk Aksara Lampung</strong> (tradisi bentuk cetak) — Dr. Eng. Admi Syarif (CC BY-SA 4.0).
                </figcaption>
              </figure>
              <figure className="bg-white rounded-2xl p-5 border border-tapisDeep/10 shadow-sm">
                <img
                  src="/assets/aksara/foto-bagan/aksara-lampung-2.jpg"
                  alt="Foto papan ketik dengan tata letak tombol Aksara Lampung oleh Adi yuza"
                  loading="lazy"
                  className="w-full rounded-xl object-contain bg-ivory border border-tapisDeep/10"
                />
                <figcaption className="mt-3 text-xs text-gray-600 leading-relaxed">
                  <strong>Tata Letak Papan Ketik Aksara Lampung</strong> (pemetaan tombol Latin) — Adi yuza (CC BY-SA 3.0).
                </figcaption>
              </figure>
            </section>
          </div>
        )}

        {/* 4 Learning Steps Tracker */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm">
          <h2 className="font-serif text-3xl text-tapisDeep mb-4">Checklist Jalur Belajar Bertahap</h2>
          <ol className="grid md:grid-cols-2 gap-3">
            {LEARNING_STEPS.map((step) => {
              const done = completedSteps.includes(step.id);
              return (
                <li
                  key={step.id}
                  className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    done ? "bg-ivory border-tapisGold" : "bg-white border-tapisDeep/12"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 border-2 ${
                        done
                          ? "bg-tapisDeep text-tapisGold border-tapisGold"
                          : "bg-ivory text-tapisDeep border-tapisDeep/30"
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : step.id}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta">
                        {step.badge}
                      </span>
                      <h3 className="font-bold text-sm text-tapisDeep">{step.title}</h3>
                      <p className="text-xs text-gray-600 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className={`px-3 py-2 rounded-lg text-[11px] font-bold shrink-0 min-h-[38px] ${
                      done
                        ? "bg-tapisDeep text-tapisGold"
                        : "border border-tapisDeep text-tapisDeep hover:bg-tapisDeep hover:text-white"
                    }`}
                  >
                    {done ? "Selesai ✓" : "Tandai (+20 XP)"}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
