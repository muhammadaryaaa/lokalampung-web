"use client";

import { useState } from "react";
import { Download } from "lucide-react";

export function SertifikatPaspor({ xp, tierTitle, tierLevel }: { xp: number; tierTitle: string; tierLevel: number }) {
  const [name, setName] = useState("");
  const eligible = xp >= 50;
  const download = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1131;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#F7F4EC";
    ctx.fillRect(0, 0, 1600, 1131);
    ctx.strokeStyle = "#2B0C10";
    ctx.lineWidth = 10;
    ctx.strokeRect(40, 40, 1520, 1051);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 3;
    ctx.strokeRect(64, 64, 1472, 1003);
    ctx.textAlign = "center";
    ctx.fillStyle = "#8a6d2f";
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillText("LOKALAMPUNG · SANG BUMI RUWA JURAI", 800, 190);
    ctx.fillStyle = "#2B0C10";
    ctx.font = "72px Georgia, serif";
    ctx.fillText("Sertifikat Paspor Budaya", 800, 300);
    ctx.font = "30px sans-serif";
    ctx.fillStyle = "#555";
    ctx.fillText("Diberikan kepada", 800, 410);
    ctx.fillStyle = "#2B0C10";
    ctx.font = "bold 64px Georgia, serif";
    ctx.fillText(name.trim() || "Penjelajah Budaya", 800, 510);
    ctx.font = "30px sans-serif";
    ctx.fillStyle = "#555";
    ctx.fillText(`atas capaian Tingkat ${tierLevel}: ${tierTitle} (${xp} XP)`, 800, 610);
    ctx.fillText("dalam menjelajahi dan mempelajari warisan budaya Provinsi Lampung", 800, 660);
    ctx.font = "26px sans-serif";
    ctx.fillText(new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }), 800, 800);
    ctx.fillStyle = "#8a6d2f";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText("Tabik pun", 800, 950);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `sertifikat-paspor-budaya-${(name.trim() || "penjelajah").toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
  };
  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 50))}
        placeholder="Nama untuk sertifikat"
        aria-label="Nama untuk sertifikat paspor budaya"
        className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-black/25 border border-white/20 text-sm text-white placeholder:text-white/50"
      />
      <button
        type="button"
        onClick={download}
        disabled={!eligible}
        className="px-5 py-2.5 rounded-xl bg-tapisGold text-tapisDeep text-xs font-bold inline-flex items-center gap-2 disabled:opacity-40"
      >
        <Download className="w-4 h-4" /> Unduh Sertifikat
      </button>
      {!eligible && <span className="text-xs text-white/70">Sertifikat terbuka mulai 50 XP (sekarang {xp} XP).</span>}
    </div>
  );
}
