"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Eraser } from "lucide-react";
import { AKSARA_20, ANAK_SURAT } from "@/data/aksara";
import { AksaraTile } from "./AksaraTile";

interface Part { base: string; anak: string[]; baca: string }

const CONSONANTS: Record<string, string> = {
  k: "ka", g: "ga", ng: "nga", p: "pa", b: "ba", m: "ma", t: "ta", d: "da",
  n: "na", c: "ca", j: "ja", ny: "nya", y: "ya", l: "la", r: "ra", s: "sa",
  w: "wa", h: "ha", gh: "gha", f: "pa", v: "pa", z: "ja", x: "ka", q: "ka",
};
const VOWEL_ANAK: Record<string, string | null> = {
  a: null, i: "ulan-i", u: "bitan-u", e: "bicek", o: "bitan-o",
};
const FINAL_ANAK: Record<string, string> = {
  ng: "tekelubang", r: "rejunjung", n: "datasan", h: "keleniah",
};

function parseWord(word: string): Part[] {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  const parts: Part[] = [];
  let i = 0;
  while (i < w.length) {
    // konsonan awal (termasuk ng, ny, gh)
    let cons = "";
    for (const cand of [w.slice(i, i + 2), w[i]]) {
      if (CONSONANTS[cand]) { cons = cand; break; }
    }
    if (!cons) {
      // vokal mandiri
      const v = w[i];
      if (VOWEL_ANAK[v] !== undefined) {
        const anak = VOWEL_ANAK[v] ? [VOWEL_ANAK[v] as string] : [];
        parts.push({ base: "a", anak, baca: v });
        i += 1;
        continue;
      }
      i += 1;
      continue;
    }
    const base = CONSONANTS[cons];
    i += cons.length;
    const anak: string[] = [];
    let baca = cons;
    // diftong ai/au
    const dif = w.slice(i, i + 2);
    if (dif === "ai" || dif === "au") {
      anak.push(dif === "ai" ? "tekelungai" : "tekelungau");
      baca += dif;
      i += 2;
    } else if (VOWEL_ANAK[w[i]] !== undefined) {
      const v = w[i];
      if (VOWEL_ANAK[v]) anak.push(VOWEL_ANAK[v] as string);
      baca += v;
      i += 1;
    } else {
      // konsonan mati di tengah/akhir kata
      anak.push("nengen");
      parts.push({ base, anak, baca });
      continue;
    }
    // penutup suku kata -ng/-r/-n/-h bila sesudahnya bukan vokal
    const fin2 = w.slice(i, i + 2);
    if (fin2 === "ng" && VOWEL_ANAK[w[i + 2]] === undefined) {
      anak.push(FINAL_ANAK.ng); baca += "ng"; i += 2;
    } else if (FINAL_ANAK[w[i]] && VOWEL_ANAK[w[i + 1]] === undefined && w[i] !== "n" || (w[i] === "n" && VOWEL_ANAK[w[i + 1]] === undefined)) {
      anak.push(FINAL_ANAK[w[i]]); baca += w[i]; i += 1;
    }
    parts.push({ base, anak, baca });
  }
  return parts;
}

export function transliterate(text: string): { word: string; parts: Part[] }[] {
  return text.trim().split(/\s+/).filter(Boolean).slice(0, 12).map((word) => ({ word, parts: parseWord(word) }));
}

export function TransliteratorAksara() {
  const [text, setText] = useState("Tabik pun");
  const result = useMemo(() => transliterate(text), [text]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const downloadPng = async () => {
    const tiles: { src: string; label: string }[] = [];
    for (const { parts } of result) {
      for (const part of parts) {
        const base = AKSARA_20.find((a) => a.id === part.base);
        if (base) tiles.push({ src: base.tilePng, label: part.baca });
        for (const anakId of part.anak) {
          const anak = ANAK_SURAT.find((a) => a.id === anakId);
          if (anak) tiles.push({ src: anak.tilePng, label: anak.nama });
        }
      }
      tiles.push({ src: "", label: " " });
    }
    const cell = 120;
    const cols = Math.min(Math.max(tiles.length, 1), 10);
    const rows = Math.ceil(tiles.length / cols);
    const canvas = canvasRef.current ?? document.createElement("canvas");
    canvas.width = cols * cell;
    canvas.height = rows * (cell + 34) + 70;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#F7F4EC";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#2B0C10";
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText(text.slice(0, 40), 24, 44);
    await Promise.all(tiles.map(async (tile, idx) => {
      if (!tile.src) return;
      const img = new Image();
      img.src = tile.src;
      await img.decode().catch(() => undefined);
      const x = (idx % cols) * cell;
      const y = 60 + Math.floor(idx / cols) * (cell + 34);
      ctx.drawImage(img, x + 10, y, cell - 20, cell - 20);
      ctx.font = "16px sans-serif";
      ctx.fillStyle = "#6b4a1f";
      ctx.textAlign = "center";
      ctx.fillText(tile.label, x + cell / 2, y + cell + 8);
      ctx.textAlign = "left";
    }));
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `aksara-lampung-${text.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 30) || "teks"}.png`;
    a.click();
  };

  return (
    <section className="bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm">
      <h2 className="font-serif text-3xl text-tapisDeep">Transliterator Aksara Lampung</h2>
      <p className="text-xs text-gray-600 mt-1 max-w-2xl leading-relaxed">
        Ketik kata atau kalimat Latin, aksaranya tersusun otomatis dari huruf induk dan anak huruf.
        Ejaan mengikuti kaidah Ka-Ga-Nga; kata serapan asing dibaca apa adanya.
      </p>
      <div className="flex flex-wrap gap-2 mt-5">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 80))}
          placeholder="Ketik teks, mis. Sang Bumi Ruwa Jurai"
          aria-label="Teks yang akan diubah ke Aksara Lampung"
          className="flex-1 min-w-[220px] px-4 py-3 rounded-xl border border-gray-200 text-sm bg-ivory/60"
        />
        <button type="button" onClick={() => setText("")} className="px-4 py-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 inline-flex items-center gap-1.5">
          <Eraser className="w-4 h-4" /> Kosongkan
        </button>
        <button type="button" onClick={downloadPng} disabled={!text.trim()} className="px-4 py-3 rounded-xl bg-tapisDeep text-tapisGoldSoft text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40">
          <Download className="w-4 h-4" /> Unduh PNG
        </button>
      </div>
      <div className="mt-6 p-5 rounded-2xl bg-ivory border border-tapisDeep/10 min-h-[120px]">
        {result.length === 0 ? (
          <p className="text-sm text-gray-500">Hasil aksara akan tampil di sini.</p>
        ) : (
          <div className="flex flex-wrap gap-x-8 gap-y-5">
            {result.map(({ word, parts }, wi) => (
              <div key={wi}>
                <div className="flex flex-wrap items-end gap-1.5">
                  {parts.map((part, pi) => {
                    const base = AKSARA_20.find((a) => a.id === part.base);
                    return (
                      <span key={pi} className="inline-flex items-end gap-0.5" title={part.baca}>
                        {base && (
                          <span className="w-14 h-14 inline-block">
                            <AksaraTile webpSrc={base.tileWebp} pngSrc={base.tilePng} alt={`Huruf ${base.latin}`} />
                          </span>
                        )}
                        {part.anak.map((anakId) => {
                          const anak = ANAK_SURAT.find((a) => a.id === anakId);
                          return anak ? (
                            <span key={anakId} className="w-9 h-9 inline-block -ml-1" title={anak.nama}>
                              <AksaraTile webpSrc={anak.tileWebp} pngSrc={anak.tilePng} alt={`Anak huruf ${anak.nama}`} />
                            </span>
                          ) : null;
                        })}
                      </span>
                    );
                  })}
                </div>
                <p className="text-xs font-bold text-tapisDeep mt-1.5">{word}</p>
                <p className="text-[11px] text-gray-500">{parts.map((p) => p.baca).join("-")}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </section>
  );
}
