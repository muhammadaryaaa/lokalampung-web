"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileJson,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

type Status = "pending_review" | "approved" | "rejected";
type Filter = Status | "all";

interface Contribution {
  id: string;
  status: Status;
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

const TOKEN_KEY = "lokalampung_admin_token";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "pending_review", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
  { value: "all", label: "Semua" },
];

const STATUS_LABEL: Record<Status, string> = {
  pending_review: "Menunggu peninjauan",
  approved: "Disetujui",
  rejected: "Ditolak",
};

const STATUS_CLASS: Record<Status, string> = {
  pending_review: "bg-amber-100 text-amber-900 border-amber-300",
  approved: "bg-emerald-100 text-emerald-900 border-emerald-300",
  rejected: "bg-rose-100 text-rose-900 border-rose-300",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminKontribusiClient() {
  const [tokenInput, setTokenInput] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("pending_review");
  const [items, setItems] = useState<Contribution[]>([]);
  const [storage, setStorage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(
    async (activeToken: string, activeFilter: Filter) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`/api/contributions?status=${activeFilter}`, {
          headers: { "x-admin-token": activeToken },
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json.error || `Gagal memuat antrean (${res.status}).`);
        }
        setItems(Array.isArray(json.contributions) ? json.contributions : []);
        setStorage(typeof json.storage === "string" ? json.storage : null);
      } catch (err) {
        setItems([]);
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat antrean moderasi."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Token hanya disimpan selama sesi tab ini (sessionStorage), bukan permanen.
  useEffect(() => {
    const saved = sessionStorage.getItem(TOKEN_KEY);
    if (saved) {
      setToken(saved);
      void load(saved, "pending_review");
    }
  }, [load]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const value = tokenInput.trim();
    if (!value) return;
    sessionStorage.setItem(TOKEN_KEY, value);
    setToken(value);
    setTokenInput("");
    setNotice(null);
    void load(value, filter);
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setItems([]);
    setStorage(null);
    setErrorMsg(null);
    setNotice(null);
  }

  function handleFilter(next: Filter) {
    setFilter(next);
    setNotice(null);
    if (token) void load(token, next);
  }

  async function handleModerate(item: Contribution, status: "approved" | "rejected") {
    if (!token) return;
    setBusyId(item.id);
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch("/api/contributions", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
        },
        body: JSON.stringify({ id: item.id, status }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `Gagal mengubah status (${res.status}).`);
      }
      setNotice(
        status === "approved"
          ? `“${item.cultureName}” disetujui.`
          : `“${item.cultureName}” ditolak.`
      );
      await load(token, filter);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengubah status moderasi."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-tapisDeep/15 pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Moderasi Admin
        </span>
        <h1 className="mt-1 font-serif text-4xl text-tapisDeep sm:text-5xl">
          Antrean Kontribusi Budaya
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-600">
          Tinjau kiriman publik berstatus <em>pending review</em>, lalu setujui atau
          tolak. Halaman ini terlindungi token moderator di server dan tidak
          terindeks mesin pencari.
        </p>
      </div>

      {!token ? (
        <form
          onSubmit={handleLogin}
          className="mt-7 space-y-4 rounded-2xl border border-tapisDeep/10 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex items-start gap-3 text-sm text-gray-700">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-tapisMaroon" />
            <p>
              Masukkan <strong>ADMIN_MODERATION_TOKEN</strong> yang diatur pada
              environment server. Token hanya disimpan selama sesi tab ini dan
              tidak pernah dikirim ke pihak lain.
            </p>
          </div>
          <div>
            <label
              htmlFor="adminToken"
              className="mb-1.5 block text-xs font-bold text-tapisDeep"
            >
              Token Moderator
            </label>
            <input
              id="adminToken"
              type="password"
              autoComplete="off"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Token moderator"
              className="w-full rounded-xl border border-gray-200 bg-ivory/70 px-3.5 py-2.5 text-sm"
            />
          </div>
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{errorMsg}</span>
            </div>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-tapisDeep px-5 py-2.5 text-sm font-bold text-ivory transition hover:bg-tapisMaroon"
          >
            <KeyRound className="h-4 w-4 text-tapisGold" />
            Buka Antrean
          </button>
        </form>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => handleFilter(f.value)}
                aria-pressed={filter === f.value}
                className={
                  filter === f.value
                    ? "rounded-full bg-tapisDeep px-4 py-1.5 text-xs font-bold text-ivory"
                    : "rounded-full border border-tapisDeep/20 bg-white px-4 py-1.5 text-xs font-bold text-tapisDeep transition hover:border-tapisGold"
                }
              >
                {f.label}
              </button>
            ))}
            <span className="mx-1 hidden h-5 w-px bg-tapisDeep/15 sm:block" />
            <button
              type="button"
              onClick={() => void load(token, filter)}
              className="inline-flex items-center gap-1.5 rounded-full border border-tapisDeep/20 bg-white px-4 py-1.5 text-xs font-bold text-tapisDeep transition hover:border-tapisGold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-tapisDeep/20 bg-white px-4 py-1.5 text-xs font-bold text-tapisDeep transition hover:border-rose-400 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
            {storage && (
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-tapisGold/60 bg-ivory px-3 py-1.5 text-[11px] font-bold text-tapisDeep">
                {storage === "supabase" ? (
                  <Database className="h-3.5 w-3.5 text-tapisMaroon" />
                ) : (
                  <FileJson className="h-3.5 w-3.5 text-tapisMaroon" />
                )}
                {storage === "supabase"
                  ? "Supabase PostgreSQL"
                  : "Berkas lokal (fallback)"}
              </span>
            )}
          </div>

          {notice && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{notice}</span>
            </div>
          )}
          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="mt-10 flex items-center justify-center gap-2 text-sm text-gray-600">
              <Loader2 className="h-5 w-5 animate-spin text-tapisMaroon" />
              Memuat antrean…
            </div>
          ) : items.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-dashed border-tapisDeep/25 bg-white/60 p-10 text-center">
              <p className="font-serif text-2xl text-tapisDeep">Tidak ada kiriman</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
                {filter === "pending_review"
                  ? "Antrean peninjauan kosong. Kiriman publik baru akan muncul di sini."
                  : "Belum ada kiriman pada filter ini."}
              </p>
            </div>
          ) : (
            <ul className="mt-7 space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-tapisDeep/10 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-serif text-2xl leading-snug text-tapisDeep">
                        {item.cultureName}
                      </h2>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.category} · {item.regionId} · oleh {item.senderName} ·{" "}
                        {formatDate(item.submittedAt)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold ${STATUS_CLASS[item.status]}`}
                    >
                      {STATUS_LABEL[item.status]}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                    {item.description}
                  </p>
                  <p className="mt-3 break-words text-xs text-gray-500">
                    <strong className="text-tapisDeep">Sumber:</strong>{" "}
                    {item.sourceReference}
                  </p>
                  {item.attachmentName && (
                    <p className="mt-1 break-words text-xs text-gray-500">
                      <strong className="text-tapisDeep">Lampiran:</strong>{" "}
                      {item.attachmentName}
                      {item.attachmentSizeBytes !== null &&
                        ` (${Math.round(item.attachmentSizeBytes / 1024)} KB)`}
                    </p>
                  )}
                  <p className="mt-1 break-all text-[11px] text-gray-400">
                    ID: {item.id}
                    {item.reviewedAt &&
                      ` · ditinjau ${formatDate(item.reviewedAt)}`}
                  </p>

                  {item.status === "pending_review" && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-tapisDeep/10 pt-4">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleModerate(item, "approved")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-tapisDeep px-4 py-2 text-sm font-bold text-ivory transition hover:bg-tapisMaroon disabled:opacity-50"
                      >
                        {busyId === item.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-tapisGold" />
                        )}
                        Setujui
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleModerate(item, "rejected")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Tolak
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
