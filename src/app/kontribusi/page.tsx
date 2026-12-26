"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { ALL_CULTURE_CATEGORIES } from "@/data/types";
import { REGIONS_15 } from "@/data/regions";

function KontribusiFormInner() {
  const searchParams = useSearchParams();
  const initialCulture = searchParams.get("budaya") || "";

  const [senderName, setSenderName] = useState("");
  const [cultureName, setCultureName] = useState(initialCulture);
  const [category, setCategory] = useState<string>(ALL_CULTURE_CATEGORIES[0]);
  const [regionId, setRegionId] = useState(REGIONS_15[0].id);
  const [description, setDescription] = useState("");
  const [sourceReference, setSourceReference] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const [attachmentSizeBytes, setAttachmentSizeBytes] = useState<number | undefined>();
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ id: string; message: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachmentName(undefined);
      setAttachmentSizeBytes(undefined);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("Ukuran lampiran foto maksimal 2 MB.");
      e.target.value = "";
      return;
    }
    setErrorMsg(null);
    setAttachmentName(file.name);
    setAttachmentSizeBytes(file.size);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          cultureName,
          category,
          regionId,
          description,
          sourceReference,
          attachmentName,
          attachmentSizeBytes,
          consent,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const detail = Array.isArray(json.issues) ? ` (${json.issues.join("; ")})` : "";
        setErrorMsg((json.error || "Gagal mengirim pengajuan.") + detail);
      } else {
        setSuccessInfo({ id: json.id, message: json.message });
        setCultureName("");
        setDescription("");
        setSourceReference("");
        setAttachmentName(undefined);
        setAttachmentSizeBytes(undefined);
        setConsent(false);
      }
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat mengirim pengajuan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-6 border-b border-tapisDeep/15">
        <span className="text-xs font-bold uppercase tracking-widest text-terracotta">
          Partisipasi Publik
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-1">
          Kontribusi &amp; Koreksi Budaya
        </h1>
        <p className="text-sm text-gray-600 mt-2 max-w-2xl">
          Bantu memperkaya dokumentasi budaya dari 15 kabupaten/kota di Lampung. Tanpa login, cukup sertakan deskripsi dan rujukan pendukung.
        </p>
      </div>

      <div className="mt-6 p-4 rounded-xl bg-white border border-tapisDeep/15 flex items-start gap-3 text-xs text-gray-700">
        <ShieldCheck className="w-5 h-5 text-tapisMaroon shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Kebijakan Moderasi:</strong> Setiap kiriman pengunjung masuk ke antrean peninjauan (<em>pending review</em>) dan <strong>tidak langsung dipublikasikan</strong> ke ensiklopedia sebelum diverifikasi oleh tim kurator LokaLampung.
        </p>
      </div>

      {successInfo && (
        <div
          role="status"
          className="mt-6 p-5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold">Pengajuan Diterima untuk Moderasi</p>
            <p className="mt-1">{successInfo.message}</p>
            <p className="text-xs text-emerald-800 mt-1">ID Tiket: {successInfo.id}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 flex items-start gap-3 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-7 bg-white rounded-2xl p-6 sm:p-8 border border-tapisDeep/10 shadow-sm space-y-5"
      >
        {/* Honeypot field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="senderName" className="block text-xs font-bold text-tapisDeep mb-1.5">
              Nama Pengirim (Opsional)
            </label>
            <input
              id="senderName"
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Boleh dikosongkan / Anonim"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cultureName" className="block text-xs font-bold text-tapisDeep mb-1.5">
              Nama Budaya / Topik Koreksi <span className="text-rose-600">*</span>
            </label>
            <input
              id="cultureName"
              type="text"
              required
              minLength={3}
              value={cultureName}
              onChange={(e) => setCultureName(e.target.value)}
              placeholder="mis. Tari Bedana Tanggamus"
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="category" className="block text-xs font-bold text-tapisDeep mb-1.5">
              Kategori Budaya <span className="text-rose-600">*</span>
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
            >
              {ALL_CULTURE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="regionId" className="block text-xs font-bold text-tapisDeep mb-1.5">
              Wilayah Kabupaten/Kota <span className="text-rose-600">*</span>
            </label>
            <select
              id="regionId"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
            >
              {REGIONS_15.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-xs font-bold text-tapisDeep mb-1.5">
            Deskripsi / Detail Informasi / Koreksi <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="description"
            required
            minLength={20}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tuliskan penjelasan lengkap budaya, asal daerah, atau bagian yang perlu dikoreksi (minimal 20 karakter)..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
          />
        </div>

        <div>
          <label htmlFor="sourceReference" className="block text-xs font-bold text-tapisDeep mb-1.5">
            Sumber Pendukung <span className="text-rose-600">*</span>
          </label>
          <input
            id="sourceReference"
            type="text"
            required
            minLength={5}
            value={sourceReference}
            onChange={(e) => setSourceReference(e.target.value)}
            placeholder="Cantumkan tautan jurnal, buku, situs dinas, atau keterangan narasumber..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-ivory/70 border border-gray-200 text-sm"
          />
        </div>

        <div>
          <label htmlFor="attachment" className="block text-xs font-bold text-tapisDeep mb-1.5">
            Lampiran Foto Pendukung (Opsional, maks. 2 MB)
          </label>
          <input
            id="attachment"
            type="file"
            accept="image/webp,image/jpeg,image/png"
            onChange={handleFileChange}
            className="block w-full text-xs text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-sand file:text-tapisDeep hover:file:bg-tapisGoldSoft/50"
          />
          {attachmentName && (
            <p className="text-xs text-gray-600 mt-1">
              Terpilih: <strong>{attachmentName}</strong>
            </p>
          )}
        </div>

        <label className="flex items-start gap-2.5 text-xs text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 rounded border-gray-300"
          />
          <span>
            Saya menyatakan informasi ini ditulis dengan itikad baik dan menyetujui penggunaannya untuk tujuan edukasi serta pelestarian budaya di LokaLampung setelah melalui proses pemeriksaan.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-tapisDeep text-white font-bold text-sm hover:bg-tapisMaroon transition-colors inline-flex items-center gap-2 disabled:opacity-50 min-h-[46px]"
        >
          <Send className="w-4 h-4 text-tapisGold" />
          <span>{submitting ? "Mengirim Pengajuan..." : "Kirim untuk Pemeriksaan"}</span>
        </button>
      </form>
    </div>
  );
}

export default function KontribusiPage() {
  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />
      <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-12 text-sm">Memuat formulir...</div>}>
        <KontribusiFormInner />
      </Suspense>
    </div>
  );
}
