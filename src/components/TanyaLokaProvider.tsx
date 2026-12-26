"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

export interface TanyaLokaRef {
  title: string;
  type: string;
  href: string;
}

export interface TanyaLokaMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  aiActive?: boolean;
  mode?: string;
  notice?: string;
  references?: TanyaLokaRef[];
  kamusMatches?: { id: string; indonesia: string; dialekA: string; dialekO: string }[];
  error?: boolean;
}

interface PageContextMeta {
  label: string;
  contextPrompt: string;
  suggestions: string[];
}

interface TanyaLokaContextValue {
  open: boolean;
  setOpen: (v: boolean) => void;
  messages: TanyaLokaMessage[];
  loading: boolean;
  streamingId: string | null;
  pageMeta: PageContextMeta;
  setCustomPageMeta: (meta: PageContextMeta | null) => void;
  openWithQuestion: (question?: string) => void;
  sendQuestion: (question: string) => Promise<void>;
  resetConversation: () => void;
}

const DEFAULT_META_BY_ROUTE: Record<string, PageContextMeta> = {
  "/": {
    label: "Beranda LokaLampung",
    contextPrompt: "Pengunjung berada di halaman utama LokaLampung.",
    suggestions: [
      "Apa makna Piil Pesenggiri?",
      "Apa perbedaan Pepadun dan Saibatin?",
      "Bagaimana sejarah kain Tapis?",
      "Apa itu Sekala Brak?",
    ],
  },
  "/sejarah": {
    label: "Jejak Sejarah Lampung",
    contextPrompt: "Pengunjung sedang membaca linimasa sejarah Provinsi Lampung.",
    suggestions: [
      "Apa isi Prasasti Hujung Langit 997 M?",
      "Bagaimana peran Kepaksian Sekala Brak?",
      "Siapa Radin Inten II?",
      "Kapan Provinsi Lampung dibentuk?",
    ],
  },
  "/peta": {
    label: "Peta Budaya 15 Wilayah",
    contextPrompt: "Pengunjung sedang menjelajahi peta 15 kabupaten/kota di Lampung.",
    suggestions: [
      "Budaya apa yang berasal dari wilayah Pesisir Barat?",
      "Di mana saja wilayah adat Pepadun?",
      "Apa kekhasan Tulang Bawang Barat?",
      "Wilayah mana sentra Kain Tapis?",
    ],
  },
  "/belajar": {
    label: "Lab Bahasa & Aksara",
    contextPrompt: "Pengunjung sedang belajar Bahasa Lampung Dialek A/O dan Aksara Ka-Ga-Nga.",
    suggestions: [
      "Bagaimana cara membaca Aksara Lampung?",
      "Apa perbedaan Dialek A (Api) dan Dialek O (Nyow)?",
      "Apa fungsi Anak Huruf Nengen?",
      "Apa sapaan khas Lampung saat bertamu?",
    ],
  },
  "/budaya": {
    label: "Ensiklopedia Budaya",
    contextPrompt: "Pengunjung sedang menelusuri katalog 73 entri budaya Lampung.",
    suggestions: [
      "Jelaskan Tari Sigeh Penguten",
      "Apa fungsi Nuwo Sesat?",
      "Bagaimana tradisi Nyeruit dilakukan?",
      "Apa itu Pesta Sekura?",
    ],
  },
};

const TanyaLokaContext = createContext<TanyaLokaContextValue | null>(null);

const WELCOME_MSG: TanyaLokaMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Halo! Saya Tanya Loka, asisten budaya Lampung. Ada yang ingin kamu ketahui tentang tradisi, sejarah, wilayah, atau Aksara Ka-Ga-Nga Lampung?",
};

export function TanyaLokaProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<TanyaLokaMessage[]>([WELCOME_MSG]);
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [customPageMeta, setCustomPageMeta] = useState<PageContextMeta | null>(null);

  const pageMeta = useMemo(() => {
    if (customPageMeta) return customPageMeta;
    const matchedKey =
      Object.keys(DEFAULT_META_BY_ROUTE)
        .filter((k) => k !== "/")
        .find((k) => pathname.startsWith(k)) || "/";
    return DEFAULT_META_BY_ROUTE[matchedKey] || DEFAULT_META_BY_ROUTE["/"];
  }, [customPageMeta, pathname]);

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question || loading) return;

      const userMsg: TanyaLokaMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: question,
      };
      const botId = `a_${Date.now() + 1}`;
      const placeholderBot: TanyaLokaMessage = {
        id: botId,
        role: "assistant",
        content: "",
      };

      setMessages((prev) => [...prev, userMsg, placeholderBot]);
      setLoading(true);
      setStreamingId(botId);

      try {
        const res = await fetch("/api/tanya-loka", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            pageContext: pageMeta.contextPrompt,
            stream: true,
          }),
        });

        const contentType = res.headers.get("content-type") || "";
        if (contentType.includes("text/event-stream") && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let accumulated = "";

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const payloadStr = trimmed.slice(5).trim();
              if (!payloadStr || payloadStr === "[DONE]") continue;
              try {
                const evt = JSON.parse(payloadStr);
                if (evt.type === "meta") {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === botId
                        ? {
                            ...m,
                            aiActive: evt.aiActive,
                            mode: evt.mode,
                            notice: evt.notice,
                            references: evt.references,
                            kamusMatches: evt.kamusMatches,
                          }
                        : m
                    )
                  );
                } else if (evt.type === "delta" && typeof evt.text === "string") {
                  accumulated += evt.text;
                  setMessages((prev) =>
                    prev.map((m) => (m.id === botId ? { ...m, content: accumulated } : m))
                  );
                } else if (evt.type === "done" && !accumulated && evt.fallbackText) {
                  accumulated = evt.fallbackText;
                  setMessages((prev) =>
                    prev.map((m) => (m.id === botId ? { ...m, content: accumulated } : m))
                  );
                }
              } catch {
                // ignore malformed SSE chunk
              }
            }
          }
        } else {
          const json = await res.json();
          if (!res.ok) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botId
                  ? {
                      ...m,
                      error: true,
                      content: json.error || "Maaf, Tanya Loka gagal memproses pertanyaan.",
                    }
                  : m
              )
            );
          } else {
            const fallbackBody =
              json.answer ||
              (json.references?.length
                ? "AI eksternal sedang nonaktif. Berikut entri budaya LokaLampung yang paling relevan dengan pertanyaan Anda:"
                : "Maaf, belum ditemukan entri yang cocok di basis pengetahuan LokaLampung untuk pertanyaan ini. Coba kata kunci lain seperti Tapis, Siger, Pepadun, atau Sekala Brak.");
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botId
                  ? {
                      ...m,
                      content: fallbackBody,
                      aiActive: json.aiActive,
                      mode: json.mode,
                      notice: json.notice,
                      references: json.references,
                      kamusMatches: json.kamusMatches,
                    }
                  : m
              )
            );
          }
        }
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  error: true,
                  content: "Koneksi ke Tanya Loka terganggu. Silakan coba lagi atau gunakan Pencarian Ensiklopedia.",
                }
              : m
          )
        );
      } finally {
        setLoading(false);
        setStreamingId(null);
      }
    },
    [loading, pageMeta.contextPrompt]
  );

  const openWithQuestion = useCallback(
    (question?: string) => {
      setOpen(true);
      if (question && question.trim()) {
        void sendQuestion(question);
      }
    },
    [sendQuestion]
  );

  const resetConversation = useCallback(() => {
    if (loading) return;
    setMessages([WELCOME_MSG]);
  }, [loading]);

  const value = useMemo(
    () => ({
      open,
      setOpen,
      messages,
      loading,
      streamingId,
      pageMeta,
      setCustomPageMeta,
      openWithQuestion,
      sendQuestion,
      resetConversation,
    }),
    [open, messages, loading, streamingId, pageMeta, openWithQuestion, sendQuestion, resetConversation]
  );

  return <TanyaLokaContext.Provider value={value}>{children}</TanyaLokaContext.Provider>;
}

export function useTanyaLoka() {
  const ctx = useContext(TanyaLokaContext);
  if (!ctx) throw new Error("useTanyaLoka must be used inside TanyaLokaProvider");
  return ctx;
}
