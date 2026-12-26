import { Suspense } from "react";
import type { Metadata } from "next";
import { LampungMapClient } from "@/components/LampungMapClient";

export const metadata: Metadata = {
  title: "Peta Persebaran Budaya 15 Kabupaten/Kota",
  description:
    "Peta interaktif persebaran budaya Provinsi Lampung mencakup seluruh 13 kabupaten dan 2 kota dengan profil adat Pepadun dan Saibatin.",
};

export default function PetaPage() {
  return (
    <div className="pt-[68px] bg-ivory min-h-screen relative">
      <div className="tx-band-maroon" aria-hidden="true" />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-gray-600">
            Memuat peta interaktif 15 kabupaten/kota...
          </div>
        }
      >
        <LampungMapClient />
      </Suspense>
    </div>
  );
}
