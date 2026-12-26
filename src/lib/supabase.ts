/**
 * Klien Supabase server-only (REST/PostgREST) untuk LokaLampung v2.
 *
 * Modul ini HANYA boleh diimpor dari kode server (route handler / server
 * component). Ia membaca SUPABASE_SERVICE_ROLE_KEY yang melewati Row Level
 * Security, jadi kunci tersebut tidak boleh pernah sampai ke frontend:
 * jangan beri awalan NEXT_PUBLIC_ dan jangan impor berkas ini dari komponen
 * "use client".
 *
 * Sengaja memakai fetch bawaan (tanpa dependensi baru) agar paket tetap ramping.
 */

if (typeof window !== "undefined") {
  throw new Error("src/lib/supabase.ts hanya boleh berjalan di server.");
}

export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

/** Konfigurasi Supabase dari environment server, atau null bila belum diatur. */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;
  return { url, serviceRoleKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export class SupabaseRequestError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "SupabaseRequestError";
    this.status = status;
  }
}

/**
 * Panggil REST API Supabase (PostgREST) dengan service role.
 * `path` adalah jalur sesudah /rest/v1, mis. "/culture_contributions?select=*".
 */
export async function supabaseRest<T>(
  path: string,
  init: { method?: string; body?: unknown; prefer?: string } = {}
): Promise<T> {
  const config = getSupabaseConfig();
  if (!config) {
    throw new SupabaseRequestError(
      503,
      "Supabase belum dikonfigurasi di server (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY kosong)."
    );
  }

  let res: Response;
  try {
    res = await fetch(`${config.url}/rest/v1${path}`, {
      method: init.method ?? "GET",
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        "Content-Type": "application/json",
        ...(init.prefer ? { Prefer: init.prefer } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch {
    throw new SupabaseRequestError(
      503,
      "Tidak dapat terhubung ke Supabase. Periksa SUPABASE_URL dan koneksi server."
    );
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    // Jangan teruskan detail mentah PostgREST ke klien; cukup untuk log server.
    console.error(
      `[supabase] ${init.method ?? "GET"} ${path} -> ${res.status}`,
      text.slice(0, 500)
    );
    throw new SupabaseRequestError(
      503,
      "Penyimpanan database sedang tidak dapat diakses. Silakan coba lagi beberapa saat."
    );
  }

  return parsed as T;
}
