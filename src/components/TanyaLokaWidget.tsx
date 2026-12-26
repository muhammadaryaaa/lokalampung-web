"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Info, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { TanyaLokaLogo } from "./TanyaLokaLogo";
import { useTanyaLoka } from "./TanyaLokaProvider";


// Renderer markdown ringan untuk jawaban AI: paragraf, **tebal**, *miring*,
// daftar "- " dan "1. ", tanpa menampilkan simbol markdown mentah.
function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-${i}`} className="font-semibold text-tapisDeep">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={`${keyPrefix}-${i}`}>{part.slice(1, -1)}</em>;
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

function AssistantText({ content }: { content: string }) {
  const blocks = content.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-2">
      {blocks.map((block, bi) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const isList = lines.length > 0 && lines.every((l) => /^([-*•]|\d+[.)])\s+/.test(l));
        if (isList) {
          const ordered = /^\d+[.)]\s+/.test(lines[0]);
          const items = lines.map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, ""));
          const ListTag = ordered ? "ol" : "ul";
          return (
            <ListTag key={bi} className={`${ordered ? "list-decimal" : "list-disc"} pl-5 space-y-1`}>
              {items.map((item, ii) => (
                <li key={ii}>{renderInline(item, `${bi}-${ii}`)}</li>
              ))}
            </ListTag>
          );
        }
        const text = lines.join(" ").replace(/^#{1,6}\s+/, "");
        return <p key={bi}>{renderInline(text, `${bi}`)}</p>;
      })}
    </div>
  );
}

export function TanyaLokaWidget() {
  const {
    open,
    setOpen,
    messages,
    loading,
    streamingId,
    pageMeta,
    sendQuestion,
    resetConversation,
  } = useTanyaLoka();

  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, messages]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    void sendQuestion(text);
  };

  return (
    <>
      {/* Floating Launcher (Desktop & Mobile) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka Tanya Loka — Asisten AI Budaya Lampung"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[75] group inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-tapisDeep text-white border border-tapisGold/60 shadow-2xl hover:bg-tapisMaroon hover:-translate-y-0.5 transition-all min-h-[48px]"
        >
          <span className="relative flex items-center justify-center">
            <TanyaLokaLogo className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-tapisGold border border-tapisDeep animate-pulse"
            />
          </span>
          <span className="flex flex-col items-start text-left leading-tight">
            <span className="text-xs font-extrabold text-tapisGoldSoft">Tanya Loka</span>
            <span className="hidden sm:block text-[10px] text-white/75">Asisten Budaya AI</span>
          </span>
        </button>
      )}

      {/* Slide-over AI Drawer / Bottom Sheet */}
      {open && (
        <div
          className="fixed inset-0 z-[85] bg-tapisDeep/45 backdrop-blur-[2px] flex justify-end items-end sm:items-stretch"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Panel percakapan Tanya Loka"
            className="w-full sm:max-w-[440px] h-[88dvh] sm:h-full bg-ivory text-ink shadow-2xl border-t sm:border-t-0 sm:border-l border-tapisGold/40 rounded-t-2xl sm:rounded-none flex flex-col overflow-hidden animate-drawer-in"
          >
            {/* Header */}
            <div className="tapis-surface text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-tapisGold/30 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <TanyaLokaLogo className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-xl text-white leading-none">Tanya Loka</h2>
                    <span className="px-2 py-0.5 rounded-full bg-tapisGold/20 text-tapisGoldSoft text-[10px] font-bold">
                      AI Budaya
                    </span>
                  </div>
                  <p className="text-[11px] text-white/75 truncate mt-0.5">
                    Asisten AI Budaya Lampung • {pageMeta.label}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={resetConversation}
                  disabled={loading}
                  title="Percakapan Baru"
                  aria-label="Mulai percakapan baru"
                  className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-40 min-w-[38px] min-h-[38px] flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup panel Tanya Loka"
                  className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 min-w-[38px] min-h-[38px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-tapisDeep text-white rounded-br-sm"
                        : msg.error
                        ? "bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-sm"
                        : "bg-white border border-tapisDeep/12 text-ink shadow-xs rounded-bl-sm"
                    }`}
                  >
                    {msg.role === "assistant" && msg.id === streamingId && !msg.content ? (
                      <span className="inline-flex items-center gap-1.5 text-gray-500 text-xs">
                        <Sparkles className="w-3.5 h-3.5 text-tapisMaroon animate-spin" />
                        Menelusuri arsip budaya Lampung...
                      </span>
                    ) : msg.role === "assistant" ? (
                      <AssistantText content={msg.content} />
                    ) : (
                      <div className="whitespace-pre-line">{msg.content}</div>
                    )}

                    {msg.notice && (
                      <div
                        className={`mt-2.5 pt-2 border-t text-[11px] flex items-start gap-1.5 ${
                          msg.aiActive
                            ? "border-gray-100 text-gray-500"
                            : "border-amber-200 text-amber-800"
                        }`}
                      >
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{msg.notice}</span>
                      </div>
                    )}

                    {msg.references && msg.references.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-gray-100 space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-tapisMaroon">
                          Rujukan Terkait ({msg.references.length})
                        </p>
                        <div className="space-y-1">
                          {msg.references.slice(0, 4).map((ref) => (
                            <Link
                              key={ref.href}
                              href={ref.href}
                              onClick={() => setOpen(false)}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-ivory hover:bg-sand/70 text-[11px] font-semibold text-tapisDeep transition-colors"
                            >
                              <span className="truncate">{ref.title}</span>
                              <ArrowRight className="w-3 h-3 shrink-0 text-tapisMaroon" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Contextual Suggestions when starting or fresh */}
              <div className="pt-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Saran Pertanyaan ({pageMeta.label})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {pageMeta.suggestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuestion(q)}
                      className="text-left text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-tapisDeep/15 text-tapisDeep hover:border-tapisGold hover:bg-sand/40 transition-colors disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div ref={endRef} />
            </div>

            {/* Footer Input + Quick Fallback Link */}
            <div className="p-3.5 sm:p-4 bg-white border-t border-tapisDeep/12 shrink-0 space-y-2">
              <form onSubmit={onSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Tanya budaya, sejarah, atau aksara Lampung..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-ivory border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tapisGold min-h-[44px]"
                />
                <button
                  type="submit"
                  disabled={loading || input.trim().length < 2}
                  aria-label="Kirim pertanyaan ke Tanya Loka"
                  className="px-4 py-2.5 rounded-xl bg-tapisDeep text-tapisGold font-bold text-xs hover:bg-tapisMaroon transition-colors disabled:opacity-40 min-h-[44px] inline-flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Kirim</span>
                </button>
              </form>
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span>Berbasis arsip terverifikasi LokaLampung (tanpa akun)</span>
                <Link
                  href="/cari"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-1 font-bold text-tapisMaroon hover:underline"
                >
                  <BookOpen className="w-3 h-3" /> Pencarian Lengkap
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
