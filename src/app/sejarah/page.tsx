import type { Metadata } from "next";
import { SejarahClient } from "@/components/SejarahClient";

export const metadata: Metadata = {
  title: "Sejarah Provinsi Lampung",
  description:
    "Scrollytelling sejarah Lampung dari situs megalitik, Tulang Bawang, Prasasti Hujung Langit (997 M), Sekala Brak, Kesultanan Banten, hingga UU No. 14 Tahun 1964.",
};

export default function SejarahPage() {
  return <SejarahClient />;
}
