import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, MapPin, UserRound } from "lucide-react";
import { listContributions } from "@/lib/contributions-store";
import { REGION_MAP } from "@/data/regions";

export const metadata: Metadata = {
  title: "Kontribusi Masyarakat",
  description: "Dokumentasi budaya Lampung kiriman masyarakat yang telah disetujui moderator LokaLampung.",
};
export const dynamic = "force-dynamic";

export default async function KontribusiMasyarakatPage() {
  let items: Awaited<ReturnType<typeof listContributions>>["records"] = [];
  let gagal = false;
  try {
    items = (await listContributions("approved")).records;
  } catch {
    gagal = true;
  }
  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon" aria-hidden="true" />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/kontribusi" className="inline-flex items-center gap-2 text-sm font-bold text-tapisMaroon hover:underline">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Kontribusi
        </Link>
        <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep mt-4">Kontribusi Masyarakat</h1>
        <p className="text-sm text-gray-700 mt-2 max-w-2xl leading-relaxed">
          Dokumentasi budaya kiriman warga yang sudah diperiksa dan disetujui moderator. Kirimanmu
          bisa tampil di sini setelah lolos moderasi.
        </p>
        {gagal ? (
          <p className="mt-8 p-5 rounded-2xl bg-amber-50 border border-amber-300 text-sm text-amber-950">
            Data kontribusi sedang tidak dapat dimuat. Coba muat ulang beberapa saat lagi.
          </p>
        ) : items.length === 0 ? (
          <div className="mt-8 p-8 rounded-2xl bg-white border border-tapisDeep/10 text-center">
            <p className="font-serif text-2xl text-tapisDeep">Belum ada kiriman yang disetujui</p>
            <p className="text-sm text-gray-600 mt-2">Jadilah yang pertama mendokumentasikan budaya di daerahmu.</p>
            <Link href="/kontribusi" className="mt-4 inline-flex px-5 py-2.5 rounded-xl bg-tapisDeep text-tapisGoldSoft text-xs font-bold">
              Kirim Dokumentasi
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5 mt-8">
            {items.map((item) => (
              <article key={item.id} className="bg-white rounded-2xl border border-tapisDeep/10 p-6 flex flex-col">
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full bg-tapisDeep text-tapisGoldSoft text-[11px] font-bold">{item.category}</span>
                  <span className="px-3 py-1 rounded-full bg-ivory border border-tapisDeep/15 text-[11px] font-bold text-tapisDeep inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {REGION_MAP[item.regionId]?.name ?? item.regionId}
                  </span>
                </div>
                <h2 className="font-serif text-2xl text-tapisDeep mt-3 leading-snug">{item.cultureName}</h2>
                <p className="text-sm text-gray-700 leading-relaxed mt-2 flex-1">{item.description}</p>
                {item.sourceReference && (
                  <p className="text-xs text-gray-500 mt-3 break-words">Sumber: {item.sourceReference}</p>
                )}
                <p className="text-xs font-semibold text-terracotta mt-4 inline-flex items-center gap-1.5">
                  <UserRound className="w-3.5 h-3.5" /> {item.senderName}
                </p>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
