"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FastForward,
  History,
  MessageSquare,
  Sparkles,
  X,
} from "lucide-react";
import type { WorldDialogEntry } from "@/data/world3d-dialogs";

interface ChatTurn {
  role: "speaker" | "player";
  text: string;
  evidenceLabel?: string;
}

interface DialogBoxProps {
  entry: WorldDialogEntry;
  doneChapters: number;
  quizState: "off" | "tanya" | "salah";
  onSetQuiz: (state: "off" | "tanya" | "salah") => void;
  onAnswerQuiz: (chapterIndex: number, ok: boolean) => void;
  onTravelChapter: (chapterIndex: number) => void;
  onAskTanyaLoka: (prompt: string, contextLabel: string) => void;
  onClose: () => void;
}

function kindLabel(kind: WorldDialogEntry["kind"]) {
  switch (kind) {
    case "pemandu":
      return "Pemandu";
    case "warga":
      return "Warga";
    case "rumah":
      return "Rumah Adat";
    case "portal":
      return "Gerbang Wilayah";
    case "artefak":
      return "Koleksi Budaya";
    case "sejarah":
      return "Tugu Sejarah";
  }
}

export function DialogBox({
  entry,
  doneChapters,
  quizState,
  onSetQuiz,
  onAnswerQuiz,
  onTravelChapter,
  onAskTanyaLoka,
  onClose,
}: DialogBoxProps) {
  const [nodeId, setNodeId] = useState(entry.startNodeId);
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [typedLen, setTypedLen] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const timerRef = useRef<number | null>(null);

  const lockedChapter = entry.quiz ? entry.quiz.chapterIndex > doneChapters : false;
  const currentNode = entry.nodes[nodeId] ?? entry.nodes[entry.startNodeId];
  const fullText = lockedChapter
    ? `${entry.speakerName} masih terkunci. Selesaikan Bab ${doneChapters + 1} terlebih dahulu untuk membuka catatan ini.`
    : currentNode.text;

  // Reset conversation state when switching interactable
  useEffect(() => {
    setNodeId(entry.startNodeId);
    setShowHistory(false);
    setShowSources(false);
    setImgFailed(false);
    const startNode = entry.nodes[entry.startNodeId];
    setHistory(
      lockedChapter
        ? []
        : [{ role: "speaker", text: startNode.text, evidenceLabel: startNode.evidenceLabel }]
    );
  }, [entry.id, entry.startNodeId, entry.nodes, lockedChapter]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Typewriter effect
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (reducedMotion || quizState !== "off") {
      setTypedLen(fullText.length);
      return;
    }
    setTypedLen(0);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 2;
      if (idx >= fullText.length) {
        setTypedLen(fullText.length);
        if (timerRef.current) window.clearInterval(timerRef.current);
      } else {
        setTypedLen(idx);
      }
    }, 28);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [fullText, reducedMotion, quizState]);

  const isTyping = typedLen < fullText.length;

  const skipTyping = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setTypedLen(fullText.length);
  };

  const selectChoice = (label: string, nextId: string) => {
    const nextNode = entry.nodes[nextId];
    if (!nextNode) return;
    setNodeId(nextId);
    setShowHistory(false);
    setHistory((prev) => [
      ...prev.slice(-10),
      { role: "player", text: label },
      { role: "speaker", text: nextNode.text, evidenceLabel: nextNode.evidenceLabel },
    ]);
  };

  const choices = useMemo(() => {
    if (lockedChapter || quizState !== "off") return [];
    return (currentNode.choices ?? []).slice(0, 4);
  }, [currentNode.choices, lockedChapter, quizState]);

  // Keyboard shortcuts: Space/Enter skip typing, 1-4 pick choice
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        if (isTyping) {
          e.preventDefault();
          skipTyping();
        }
        return;
      }
      if (["Digit1", "Digit2", "Digit3", "Digit4"].includes(e.code) && choices.length > 0 && !isTyping) {
        const idx = Number(e.code.slice(5)) - 1;
        if (choices[idx]) {
          e.preventDefault();
          selectChoice(choices[idx].label, choices[idx].nextId);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isTyping, choices]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Percakapan dengan ${entry.speakerName}`}
      className="pointer-events-auto absolute inset-x-2 bottom-2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-4 sm:w-[min(760px,calc(100vw-2rem))] z-30 rounded-2xl bg-[#F7F4EC] text-[#2B0C10] border-2 border-[#5A161D] shadow-2xl select-text overflow-hidden"
    >
      {/* Top accent bar */}
      <div className="h-1 bg-[#D4AF37]" aria-hidden="true" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-4 py-3 bg-[#2B0C10] text-[#F7F4EC]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-xl sm:text-2xl leading-none text-[#F7F4EC]">
              {entry.speakerName}
            </h2>
            <span className="rounded-full border border-[#D4AF37]/70 px-2 py-0.5 text-[10px] font-semibold text-[#E8CF7A]">
              {kindLabel(entry.kind)}
            </span>
            {entry.dialectTag && (
              <span className="rounded-full bg-[#5A161D] px-2 py-0.5 text-[10px] font-medium text-[#F7F4EC]">
                {entry.dialectTag}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#F7F4EC]/80 break-words leading-snug">
            {entry.speakerRole} · Gaya: {entry.speakerTone}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            aria-pressed={showHistory}
            className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 px-2.5 py-1.5 text-xs font-semibold text-[#F7F4EC] hover:bg-[#5A161D] min-h-[34px]"
          >
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Riwayat</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup percakapan"
            className="inline-flex items-center justify-center rounded-full border border-[#D4AF37]/50 p-1.5 text-[#F7F4EC] hover:bg-[#5A161D] min-h-[34px] min-w-[34px]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="max-h-[48vh] sm:max-h-[52vh] overflow-y-auto px-4 py-3 space-y-3">
        {showHistory ? (
          <div className="space-y-2" aria-label="Riwayat singkat percakapan">
            <p className="text-xs font-bold text-[#5A161D] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              Riwayat singkat
            </p>
            {history.length === 0 ? (
              <p className="text-xs text-[#2B0C10]/70">Belum ada riwayat percakapan pada titik ini.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((turn, i) => (
                  <li
                    key={i}
                    className={`rounded-xl px-3 py-2 text-xs leading-relaxed border ${
                      turn.role === "player"
                        ? "bg-[#EDE3CC] border-[#5A161D]/20 text-[#2B0C10] ml-6"
                        : "bg-white/75 border-[#5A161D]/25 text-[#2B0C10] mr-4"
                    }`}
                  >
                    <span className="block font-bold text-[10px] text-[#5A161D] mb-0.5">
                      {turn.role === "player" ? "Kamu" : entry.speakerName}
                      {turn.evidenceLabel ? ` · ${turn.evidenceLabel}` : ""}
                    </span>
                    {turn.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : quizState !== "off" && entry.quiz ? (
          <div className="space-y-3">
            <h3 className="font-serif text-xl text-[#2B0C10]">
              Lokasi mana yang tercatat di {entry.speakerName}?
            </h3>
            <div className="grid gap-2 sm:grid-cols-3">
              {entry.quiz.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onAnswerQuiz(entry.quiz!.chapterIndex, opt === entry.quiz!.answer)}
                  className="rounded-xl bg-[#5A161D] text-[#F7F4EC] border border-[#D4AF37]/60 px-3 py-2.5 text-sm font-semibold hover:bg-[#2B0C10] min-h-[44px]"
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizState === "salah" && (
              <p className="text-xs font-semibold text-[#8E2A2F]" role="alert">
                Belum tepat. Baca ulang catatan bab lalu coba kembali.
              </p>
            )}
            <button
              type="button"
              onClick={() => onSetQuiz("off")}
              className="text-xs font-semibold underline text-[#5A161D]"
            >
              Kembali ke dialog bab
            </button>
          </div>
        ) : (
          <>
            {/* Optional thumbnail for artifacts/houses/chapters */}
            <div className="flex gap-3 items-start">
              {entry.image && !imgFailed && (
                <img
                  src={entry.image}
                  alt={entry.speakerName}
                  onError={() => setImgFailed(true)}
                  className="hidden sm:block w-24 h-20 object-cover rounded-lg border border-[#5A161D]/25 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                {!lockedChapter && currentNode.evidenceLabel && (
                  <span className="inline-block mb-1 rounded-full bg-[#EDE3CC] border border-[#5A161D]/30 px-2 py-0.5 text-[10px] font-bold text-[#5A161D]">
                    {currentNode.evidenceLabel}
                  </span>
                )}
                <div
                  onClick={isTyping ? skipTyping : undefined}
                  role={isTyping ? "button" : undefined}
                  tabIndex={isTyping ? 0 : undefined}
                  onKeyDown={isTyping ? (e) => { if (e.key === "Enter") skipTyping(); } : undefined}
                  className={`text-sm sm:text-[15px] leading-relaxed text-[#2B0C10] ${isTyping ? "cursor-pointer" : ""}`}
                >
                  {fullText.slice(0, typedLen)}
                  {isTyping && <span className="inline-block w-1.5 h-4 ml-0.5 align-middle bg-[#5A161D]" aria-hidden="true" />}
                </div>
                {isTyping && (
                  <button
                    type="button"
                    onClick={skipTyping}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A161D] underline"
                  >
                    <FastForward className="w-3 h-3" aria-hidden="true" />
                    Lewati efek ketik
                  </button>
                )}
                {!lockedChapter && !isTyping && currentNode.lampungNote && (
                  <p className="mt-1.5 text-[11px] text-[#5A161D] bg-[#EDE3CC]/75 rounded-lg px-2.5 py-1 inline-block">
                    {currentNode.lampungNote}
                  </p>
                )}
              </div>
            </div>

            {/* Locked chapter shortcut */}
            {lockedChapter && (
              <button
                type="button"
                onClick={() => onTravelChapter(doneChapters)}
                className="rounded-xl bg-[#5A161D] text-[#F7F4EC] border border-[#D4AF37]/60 px-4 py-2 text-sm font-semibold min-h-[44px]"
              >
                Pergi ke Bab {doneChapters + 1}
              </button>
            )}

            {/* Branching choices (2-4) */}
            {choices.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2 pt-1">
                {choices.map((ch, idx) => (
                  <button
                    key={`${ch.nextId}-${idx}`}
                    type="button"
                    onClick={() => selectChoice(ch.label, ch.nextId)}
                    className="flex items-center justify-between gap-2 text-left rounded-xl bg-white border border-[#5A161D]/35 px-3 py-2 text-xs sm:text-sm font-semibold text-[#2B0C10] hover:bg-[#EDE3CC] hover:border-[#5A161D] transition-colors min-h-[44px]"
                  >
                    <span>
                      <span className="inline-block mr-1.5 text-[10px] font-bold text-[#5A161D] border border-[#5A161D]/40 rounded px-1">
                        {idx + 1}
                      </span>
                      {ch.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Note & Metadata */}
            <p className="text-[11px] text-[#2B0C10]/70 leading-snug">{entry.note}</p>

            {/* Footer action bar: Quiz + Tanya Loka + Links + Sources */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#5A161D]/15">
              {entry.quiz && !lockedChapter && (
                entry.quiz.chapterIndex < doneChapters ? (
                  <button
                    type="button"
                    onClick={() => onTravelChapter(entry.quiz!.chapterIndex + 1)}
                    className="rounded-full bg-[#5A161D] text-[#F7F4EC] border border-[#D4AF37] px-3.5 py-1.5 text-xs font-semibold min-h-[36px]"
                  >
                    {entry.quiz.chapterIndex === 5 ? "Bab terakhir selesai" : "Lanjut bab berikutnya"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetQuiz("tanya")}
                    className="rounded-full bg-[#5A161D] text-[#F7F4EC] border border-[#D4AF37] px-3.5 py-1.5 text-xs font-semibold min-h-[36px]"
                  >
                    Jawab kuis bab
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => onAskTanyaLoka(entry.askPrompt, entry.speakerName)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2B0C10] text-[#E8CF7A] border border-[#D4AF37]/70 px-3.5 py-1.5 text-xs font-semibold hover:bg-[#5A161D] min-h-[36px]"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Tanya lebih lanjut
              </button>

              {entry.sources.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSources((v) => !v)}
                  className="text-xs font-semibold underline text-[#5A161D] ml-auto min-h-[36px] px-1"
                >
                  {showSources ? "Tutup sumber" : `Sumber data (${entry.sources.length})`}
                </button>
              )}
            </div>

            {showSources && entry.sources.length > 0 && (
              <div className="rounded-xl bg-[#EDE3CC]/75 border border-[#5A161D]/25 px-3 py-2 text-[11px] space-y-1">
                <p className="font-bold text-[#5A161D]">Rujukan tercantum (tetap di dalam Jelajahi 3D):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[#2B0C10]">
                  {entry.sources.map((s) => (
                    <li key={s.href}>{s.label}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
