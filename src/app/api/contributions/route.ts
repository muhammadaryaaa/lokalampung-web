import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createHash, timingSafeEqual } from "crypto";
import {
  createContribution,
  listContributions,
  updateContributionStatus,
  type ContributionStatus,
} from "@/lib/contributions-store";

/**
 * /api/contributions
 *  - POST  : publik, tanpa login. Validasi Zod + honeypot + rate limit.
 *            Tersimpan sebagai pending_review ke Supabase bila terkonfigurasi,
 *            atau ke data/contributions.json sebagai fallback lokal.
 *  - GET   : moderator saja (header x-admin-token / Authorization: Bearer,
 *            dibandingkan dengan ADMIN_MODERATION_TOKEN di server).
 *  - PATCH : moderator saja, mengubah status menjadi approved / rejected.
 */

const ContributionSchema = z.object({
  senderName: z.string().trim().max(100).optional().default("Anonim"),
  cultureName: z.string().trim().min(3, "Nama budaya minimal 3 karakter").max(140),
  category: z.string().trim().min(2, "Pilih kategori budaya").max(80),
  regionId: z.string().trim().min(2, "Pilih wilayah kabupaten/kota").max(60),
  description: z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(3000),
  sourceReference: z.string().trim().min(5, "Cantumkan sumber pendukung atau catatan asal informasi").max(500),
  attachmentName: z.string().trim().max(180).optional(),
  attachmentSizeBytes: z.number().int().min(0).max(2 * 1024 * 1024, "Ukuran lampiran maksimal 2 MB").optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Persetujuan penggunaan konten wajib dicentang" }) }),
  // Honeypot anti-spam (harus kosong)
  website: z.string().max(0).optional().default(""),
});

const ModerationPatchSchema = z.object({
  id: z.string().trim().min(1, "ID kontribusi wajib diisi").max(100),
  status: z.enum(["approved", "rejected"], {
    errorMap: () => ({ message: "Status moderasi harus approved atau rejected" }),
  }),
});

function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, "").trim();
}

// In-memory rate limit sederhana (maks 5 kiriman / 10 menit per IP).
// Catatan: di serverless batas ini berlaku per instance, bukan global.
const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

const NO_STORE = { "Cache-Control": "no-store" } as const;

/**
 * Periksa token moderator. Mengembalikan respons error bila ditolak,
 * atau null bila token benar.
 */
function requireModerator(req: NextRequest): NextResponse | null {
  const expected = process.env.ADMIN_MODERATION_TOKEN?.trim();
  if (!expected) {
    return NextResponse.json(
      {
        error:
          "Moderasi belum diaktifkan di server. Atur ADMIN_MODERATION_TOKEN pada environment server terlebih dahulu.",
      },
      { status: 503, headers: NO_STORE }
    );
  }

  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const provided = (req.headers.get("x-admin-token") || bearer || "").trim();

  // Bandingkan hash agar panjang token tidak bocor lewat waktu respons.
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  if (!provided || !timingSafeEqual(a, b)) {
    return NextResponse.json(
      { error: "Token moderator tidak valid." },
      { status: 401, headers: NO_STORE }
    );
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Terlalu banyak pengajuan dalam waktu singkat. Silakan coba beberapa menit lagi." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = ContributionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validasi formulir gagal.",
          issues: parsed.error.issues.map((i) => i.message),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    try {
      const { record, storage } = await createContribution({
        senderName: sanitizeText(data.senderName || "Anonim") || "Anonim",
        cultureName: sanitizeText(data.cultureName),
        category: sanitizeText(data.category),
        regionId: sanitizeText(data.regionId),
        description: sanitizeText(data.description),
        sourceReference: sanitizeText(data.sourceReference),
        attachmentName: data.attachmentName ? sanitizeText(data.attachmentName) : null,
        attachmentSizeBytes: data.attachmentSizeBytes ?? null,
      });

      return NextResponse.json(
        {
          ok: true,
          id: record.id,
          status: record.status,
          storage,
          message:
            "Pengajuan kontribusi diterima ke antrean moderasi dan belum dipublikasikan sampai diperiksa tim kurator.",
        },
        { status: 201 }
      );
    } catch (err) {
      console.error("[contributions] gagal menyimpan kiriman:", err);
      return NextResponse.json(
        {
          error:
            "Penyimpanan kontribusi sedang tidak dapat ditulis pada lingkungan ini. Silakan coba lagi beberapa saat atau hubungi pengelola.",
        },
        { status: 503 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid. Pastikan format data benar." },
      { status: 400 }
    );
  }
}

export async function GET(req: NextRequest) {
  const denied = requireModerator(req);
  if (denied) return denied;

  const rawStatus = req.nextUrl.searchParams.get("status") || "pending_review";
  const allowed: Array<ContributionStatus | "all"> = [
    "pending_review",
    "approved",
    "rejected",
    "all",
  ];
  if (!allowed.includes(rawStatus as ContributionStatus | "all")) {
    return NextResponse.json(
      { error: "Parameter status harus pending_review, approved, rejected, atau all." },
      { status: 400, headers: NO_STORE }
    );
  }

  try {
    const { records, storage } = await listContributions(
      rawStatus as ContributionStatus | "all"
    );
    return NextResponse.json(
      { ok: true, storage, status: rawStatus, count: records.length, contributions: records },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error("[contributions] gagal membaca antrean moderasi:", err);
    return NextResponse.json(
      { error: "Antrean moderasi sedang tidak dapat dibaca. Silakan coba lagi beberapa saat." },
      { status: 503, headers: NO_STORE }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const denied = requireModerator(req);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid. Pastikan format data benar." },
      { status: 400, headers: NO_STORE }
    );
  }

  const parsed = ModerationPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validasi moderasi gagal.",
        issues: parsed.error.issues.map((i) => i.message),
      },
      { status: 400, headers: NO_STORE }
    );
  }

  try {
    const { record, storage } = await updateContributionStatus(
      parsed.data.id,
      parsed.data.status
    );
    if (!record) {
      return NextResponse.json(
        { error: "Kontribusi dengan ID tersebut tidak ditemukan." },
        { status: 404, headers: NO_STORE }
      );
    }
    return NextResponse.json(
      { ok: true, storage, contribution: record },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error("[contributions] gagal mengubah status moderasi:", err);
    return NextResponse.json(
      { error: "Status moderasi sedang tidak dapat diubah. Silakan coba lagi beberapa saat." },
      { status: 503, headers: NO_STORE }
    );
  }
}
