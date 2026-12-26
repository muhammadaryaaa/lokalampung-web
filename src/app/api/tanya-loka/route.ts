import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { REGIONS_15 } from "@/data/regions";
import { SEJARAH_CHAPTERS } from "@/data/sejarah";
import { KAMUS_DATA } from "@/data/aksara";

const QuerySchema = z.object({
  question: z.string().trim().min(2, "Pertanyaan minimal 2 karakter").max(500),
  pageContext: z.string().trim().max(300).optional(),
  stream: z.boolean().optional(),
});

const aiRateMap = new Map<string, { count: number; resetAt: number }>();
function checkAiRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = aiRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    aiRateMap.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 25) return false;
  entry.count += 1;
  return true;
}

function searchLocalKnowledge(question: string) {
  const STOP_WORDS = new Set([
    "apa",
    "apakah",
    "siapa",
    "kapan",
    "dimana",
    "mana",
    "kenapa",
    "mengapa",
    "bagaimana",
    "adalah",
    "yang",
    "dan",
    "atau",
    "dengan",
    "untuk",
    "dari",
    "pada",
    "serta",
    "itu",
    "ini",
    "cara",
    "jelaskan",
  ]);
  const tokens = question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const scoreText = (text: string) => {
    const lower = text.toLowerCase();
    return tokens.reduce((acc, tok) => (lower.includes(tok) ? acc + 1 : acc), 0);
  };

  const matchedCultures = CULTURE_ENTRIES.map((c) => ({
    item: c,
    score:
      scoreText(c.title) * 3 +
      scoreText(c.category) * 2 +
      scoreText(c.regionLabel) * 2 +
      scoreText(c.summary + " " + c.description + " " + c.philosophy),
  }))
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const matchedRegions = REGIONS_15.map((r) => ({
    item: r,
    score: scoreText(r.name + " " + r.capital + " " + r.jurai + " " + r.summary),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const matchedSejarah = SEJARAH_CHAPTERS.map((s) => ({
    item: s,
    score: scoreText(s.title + " " + s.short + " " + s.sites.join(" ") + " " + s.body.map((b) => b.text).join(" ")),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const matchedKamus = KAMUS_DATA.filter(
    (k) => scoreText(`${k.indonesia} ${k.dialekA} ${k.dialekO}`) > 0
  ).slice(0, 3);

  return { matchedCultures, matchedRegions, matchedSejarah, matchedKamus };
}

function buildSseEvent(payload: unknown): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkAiRateLimit(ip)) {
      return NextResponse.json(
        { error: "Batas pertanyaan sementara tercapai. Silakan tunggu beberapa menit." },
        { status: 429 }
      );
    }
    const body = await req.json();
    const parsed = QuerySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Pertanyaan tidak valid" },
        { status: 400 }
      );
    }

    const { question, pageContext, stream } = parsed.data;
    const local = searchLocalKnowledge(question);

    const references = [
      ...local.matchedCultures.map((m) => ({
        title: m.item.title,
        type: m.item.category,
        href: `/budaya/${m.item.slug}`,
      })),
      ...local.matchedRegions.map((m) => ({
        title: m.item.name,
        type: `Wilayah (${m.item.jurai})`,
        href: `/peta?wilayah=${m.item.id}`,
      })),
      ...local.matchedSejarah.map((m) => ({
        title: m.item.title,
        type: `Sejarah (${m.item.range})`,
        href: `/sejarah#${m.item.id}`,
      })),
    ];

    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        aiActive: false,
        mode: "local-knowledge-search",
        notice:
          "Mode AI Tanya Loka sedang nonaktif karena GEMINI_API_KEY belum dikonfigurasi di server. Menampilkan hasil pencarian langsung dari basis pengetahuan terverifikasi LokaLampung.",
        answer: null,
        references,
        kamusMatches: local.matchedKamus,
      });
    }

    const contextSnippets = [
      ...local.matchedCultures.map(
        (m) =>
          `[Budaya: ${m.item.title} | ${m.item.category} | Jurai: ${m.item.jurai} | ${m.item.regionLabel}] ${m.item.description} Filosofi: ${m.item.philosophy}`
      ),
      ...local.matchedRegions.map(
        (m) => `[Wilayah: ${m.item.name} | Ibu Kota: ${m.item.capital} | Jurai: ${m.item.jurai}] ${m.item.summary}`
      ),
      ...local.matchedSejarah.map(
        (m) => `[Sejarah: ${m.item.title} (${m.item.range})] ${m.item.body.map((b) => b.text).join(" ")}`
      ),
      ...local.matchedKamus.map(
        (k) => `[Kamus Lampung: ${k.indonesia}] Dialek A (Api): ${k.dialekA} | Dialek O (Nyow): ${k.dialekO}`
      ),
    ].join("\n\n");

    const configuredModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
    const candidateModels = Array.from(
      new Set([configuredModel, "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"])
    );
    const systemPrompt = `Anda adalah Tanya Loka, asisten AI budaya resmi platform LokaLampung.
Jawab pertanyaan HANYA berdasarkan konteks basis pengetahuan LokaLampung di bawah.
Bedakan informasi faktual terverifikasi dan interpretasi tradisi lisan jika relevan.
Jika informasi tidak tersedia pada konteks, sampaikan dengan jujur bahwa informasi tersebut belum ditemukan atau belum terverifikasi di basis data LokaLampung. Jangan mengarang fakta sejarah, tanggal, gelar, atau kutipan. Jangan meminta data pribadi pengunjung. Jawab dengan Bahasa Indonesia yang hangat, jelas, dan mudah dipahami. Format jawaban rapi: paragraf pendek yang dipisah baris kosong, gunakan **tebal** hanya untuk istilah penting, daftar diawali "- " bila memerinci, tanpa heading, tanpa tabel, dan tanpa simbol markdown lain.`;

    const fullPrompt = `${systemPrompt}${pageContext ? `\n\nKONTEKS HALAMAN AKTIF: ${pageContext}` : ""}\n\nKONTEKS TERVERIFIKASI:\n${contextSnippets || "Tidak ada entri yang cocok langsung."}\n\nPERTANYAAN PENGGUNA:\n${question}`;

    const requestBody = JSON.stringify({
      contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1600,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    // Real SSE streaming path when requested by interactive Tanya Loka drawer
    if (stream) {
      let streamRes: Response | null = null;
      for (const model of candidateModels) {
        try {
          const attempt = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: requestBody,
            }
          );
          if (attempt.ok && attempt.body) {
            streamRes = attempt;
            break;
          }
          if (attempt.status !== 404) {
            streamRes = attempt;
            break;
          }
        } catch {
          break;
        }
      }

      if (!streamRes || !streamRes.ok || !streamRes.body) {
        return NextResponse.json({
          aiActive: false,
          mode: "local-knowledge-fallback",
          notice:
            "Layanan AI eksternal tidak merespons saat ini. Menampilkan hasil pencarian terverifikasi dari basis pengetahuan lokal.",
          answer: null,
          references,
          kamusMatches: local.matchedKamus,
        });
      }

      const upstreamBody = streamRes.body;
      const sseStream = new ReadableStream({
        async start(controller) {
          controller.enqueue(
            buildSseEvent({
              type: "meta",
              aiActive: true,
              mode: "gemini-grounded-stream",
              notice:
                "Jawaban AI dirangkum dari basis pengetahuan LokaLampung. Periksa rujukan terverifikasi di bawah.",
              references,
              kamusMatches: local.matchedKamus,
            })
          );

          const reader = upstreamBody.getReader();
          const decoder = new TextDecoder();
          let buf = "";

          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              buf += decoder.decode(value, { stream: true });
              const lines = buf.split("\n");
              buf = lines.pop() || "";

              for (const line of lines) {
                const t = line.trim();
                if (!t.startsWith("data:")) continue;
                const raw = t.slice(5).trim();
                if (!raw || raw === "[DONE]") continue;
                try {
                  const chunk = JSON.parse(raw);
                  const parts: { text?: string; thought?: boolean }[] =
                    chunk?.candidates?.[0]?.content?.parts || [];
                  const delta = parts
                    .filter((p) => !p.thought && typeof p.text === "string")
                    .map((p) => p.text)
                    .join("");
                  if (delta) {
                    controller.enqueue(buildSseEvent({ type: "delta", text: delta }));
                  }
                } catch {
                  // ignore partial chunk
                }
              }
            }
          } catch {
            // graceful end
          } finally {
            controller.enqueue(
              buildSseEvent({
                type: "done",
                fallbackText: "Maaf, jawaban tidak dapat dirangkum saat ini.",
              })
            );
            controller.close();
          }
        },
      });

      return new Response(sseStream, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    // Standard JSON path
    let geminiRes: Response | null = null;
    for (const model of candidateModels) {
      try {
        const attempt = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: requestBody,
          }
        );
        if (attempt.ok) {
          geminiRes = attempt;
          break;
        }
        if (attempt.status !== 404) {
          geminiRes = attempt;
          break;
        }
      } catch {
        break;
      }
    }

    if (!geminiRes || !geminiRes.ok) {
      return NextResponse.json({
        aiActive: false,
        mode: "local-knowledge-fallback",
        notice:
          "Layanan AI eksternal tidak merespons saat ini. Menampilkan hasil pencarian terverifikasi dari basis pengetahuan lokal.",
        answer: null,
        references,
        kamusMatches: local.matchedKamus,
      });
    }

    const geminiJson = await geminiRes.json();
    const rawParts: { text?: string; thought?: boolean }[] =
      geminiJson?.candidates?.[0]?.content?.parts || [];
    const answerText =
      rawParts
        .filter((p) => !p.thought && typeof p.text === "string")
        .map((p) => p.text)
        .join("")
        .trim() || "Maaf, jawaban tidak dapat dirangkum saat ini.";

    return NextResponse.json({
      aiActive: true,
      mode: "gemini-grounded",
      notice: "Jawaban AI dirangkum dari basis pengetahuan LokaLampung. Harap periksa kembali rujukan di bawah.",
      answer: answerText,
      references,
      kamusMatches: local.matchedKamus,
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan memproses permintaan Tanya Loka." },
      { status: 500 }
    );
  }
}
