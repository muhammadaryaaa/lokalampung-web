import { Suspense } from "react";
import type { Metadata } from "next";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { BudayaCatalogClient } from "@/components/BudayaCatalogClient";

export const metadata: Metadata = {
  title: "Ensiklopedia Budaya Lampung",
  description:
    "Katalog terkurasi 46+ warisan budaya Provinsi Lampung dari 15 kabupaten/kota: tarian, kain tapis, kuliner, bahasa, aksara, rumah adat, dan situs sejarah.",
};

export default function BudayaPage() {
  return (
    <div className="pt-[68px] relative min-h-screen bg-ivory">
      <div className="tx-band-maroon" aria-hidden="true" />
      <div
        className="tapis-corner-ornament absolute top-20 right-0 w-[min(52%,680px)] h-[300px] pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative z-10">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-gray-600">
              Memuat katalog ensiklopedia budaya...
            </div>
          }
        >
          <BudayaCatalogClient entries={CULTURE_ENTRIES} />
        </Suspense>
      </div>
    </div>
  );
}
