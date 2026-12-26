/**
 * Penyimpanan antrean kontribusi budaya (server-only).
 *
 * Dua mode, dipilih otomatis dari environment server:
 *  1. Supabase PostgreSQL — bila SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY
 *     terisi. Ini mode produksi (persisten di serverless Vercel).
 *  2. Berkas lokal data/contributions.json — fallback jujur untuk pengembangan
 *     lokal/offline tanpa konfigurasi Supabase. Di serverless berkas ini tidak
 *     persisten, jadi mode ini tidak dipakai untuk produksi.
 *
 * Bila Supabase terkonfigurasi tetapi gagal diakses, fungsi di sini melempar
 * error (route mengembalikan 503) dan TIDAK diam-diam jatuh ke berkas lokal,
 * agar kiriman tidak hilang tanpa diketahui pengirim maupun moderator.
 */

import { promises as fs } from "fs";
import path from "path";
import { isSupabaseConfigured, supabaseRest } from "@/lib/supabase";

if (typeof window !== "undefined") {
  throw new Error("src/lib/contributions-store.ts hanya boleh berjalan di server.");
}

export type ContributionStatus = "pending_review" | "approved" | "rejected";
export type ContributionStorage = "supabase" | "local-file";

export interface ContributionRecord {
  id: string;
  status: ContributionStatus;
  submittedAt: string;
  senderName: string;
  cultureName: string;
  category: string;
  regionId: string;
  description: string;
  sourceReference: string;
  attachmentName: string | null;
  attachmentSizeBytes: number | null;
  reviewedAt: string | null;
}

export interface NewContribution {
  senderName: string;
  cultureName: string;
  category: string;
  regionId: string;
  description: string;
  sourceReference: string;
  attachmentName: string | null;
  attachmentSizeBytes: number | null;
}

export function contributionStorage(): ContributionStorage {
  return isSupabaseConfigured() ? "supabase" : "local-file";
}

/* ------------------------------- Supabase ------------------------------- */

interface SupabaseRow {
  id: string;
  sender_name: string;
  culture_name: string;
  category: string;
  region_id: string;
  description: string;
  source_reference: string;
  attachment_name: string | null;
  attachment_size_bytes: number | null;
  status: ContributionStatus;
  created_at: string;
  reviewed_at: string | null;
}

const SELECT_COLUMNS =
  "id,sender_name,culture_name,category,region_id,description,source_reference,attachment_name,attachment_size_bytes,status,created_at,reviewed_at";

function fromRow(row: SupabaseRow): ContributionRecord {
  return {
    id: row.id,
    status: row.status,
    submittedAt: row.created_at,
    senderName: row.sender_name,
    cultureName: row.culture_name,
    category: row.category,
    regionId: row.region_id,
    description: row.description,
    sourceReference: row.source_reference,
    attachmentName: row.attachment_name,
    attachmentSizeBytes: row.attachment_size_bytes,
    reviewedAt: row.reviewed_at,
  };
}

async function insertSupabase(input: NewContribution): Promise<ContributionRecord> {
  const rows = await supabaseRest<SupabaseRow[]>(
    `/culture_contributions?select=${SELECT_COLUMNS}`,
    {
      method: "POST",
      prefer: "return=representation",
      body: {
        sender_name: input.senderName,
        culture_name: input.cultureName,
        category: input.category,
        region_id: input.regionId,
        description: input.description,
        source_reference: input.sourceReference,
        attachment_name: input.attachmentName,
        attachment_size_bytes: input.attachmentSizeBytes,
        status: "pending_review",
      },
    }
  );
  if (!rows?.[0]) {
    throw new Error("Supabase tidak mengembalikan baris kontribusi yang tersimpan.");
  }
  return fromRow(rows[0]);
}

async function listSupabase(
  status: ContributionStatus | "all"
): Promise<ContributionRecord[]> {
  const filter = status === "all" ? "" : `&status=eq.${status}`;
  const rows = await supabaseRest<SupabaseRow[]>(
    `/culture_contributions?select=${SELECT_COLUMNS}${filter}&order=created_at.desc&limit=200`
  );
  return (rows ?? []).map(fromRow);
}

async function updateSupabase(
  id: string,
  status: "approved" | "rejected"
): Promise<ContributionRecord | null> {
  const rows = await supabaseRest<SupabaseRow[]>(
    `/culture_contributions?id=eq.${encodeURIComponent(id)}&select=${SELECT_COLUMNS}`,
    {
      method: "PATCH",
      prefer: "return=representation",
      body: { status, reviewed_at: new Date().toISOString() },
    }
  );
  return rows?.[0] ? fromRow(rows[0]) : null;
}

/* ----------------------------- Berkas lokal ----------------------------- */

function localFilePath(): string {
  return path.join(process.cwd(), "data", "contributions.json");
}

async function readLocal(): Promise<ContributionRecord[]> {
  try {
    const raw = await fs.readFile(localFilePath(), "utf-8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Normalisasi catatan lama yang mungkin belum punya field baru.
    return parsed.map((r) => ({
      attachmentSizeBytes: null,
      reviewedAt: null,
      attachmentName: null,
      ...r,
    })) as ContributionRecord[];
  } catch {
    return [];
  }
}

async function writeLocal(records: ContributionRecord[]): Promise<void> {
  const filePath = localFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(records, null, 2), "utf-8");
}

async function insertLocal(input: NewContribution): Promise<ContributionRecord> {
  const record: ContributionRecord = {
    id: `contrib_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    status: "pending_review",
    submittedAt: new Date().toISOString(),
    reviewedAt: null,
    ...input,
  };
  const existing = await readLocal();
  existing.push(record);
  await writeLocal(existing);
  return record;
}

async function listLocal(
  status: ContributionStatus | "all"
): Promise<ContributionRecord[]> {
  const all = await readLocal();
  const filtered =
    status === "all" ? all : all.filter((r) => r.status === status);
  return filtered
    .slice()
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 200);
}

async function updateLocal(
  id: string,
  status: "approved" | "rejected"
): Promise<ContributionRecord | null> {
  const all = await readLocal();
  const record = all.find((r) => r.id === id);
  if (!record) return null;
  record.status = status;
  record.reviewedAt = new Date().toISOString();
  await writeLocal(all);
  return record;
}

/* ------------------------------ API publik ------------------------------ */

export async function createContribution(
  input: NewContribution
): Promise<{ record: ContributionRecord; storage: ContributionStorage }> {
  const storage = contributionStorage();
  const record =
    storage === "supabase" ? await insertSupabase(input) : await insertLocal(input);
  return { record, storage };
}

export async function listContributions(
  status: ContributionStatus | "all"
): Promise<{ records: ContributionRecord[]; storage: ContributionStorage }> {
  const storage = contributionStorage();
  const records =
    storage === "supabase" ? await listSupabase(status) : await listLocal(status);
  return { records, storage };
}

export async function updateContributionStatus(
  id: string,
  status: "approved" | "rejected"
): Promise<{ record: ContributionRecord | null; storage: ContributionStorage }> {
  const storage = contributionStorage();
  const record =
    storage === "supabase"
      ? await updateSupabase(id, status)
      : await updateLocal(id, status);
  return { record, storage };
}
