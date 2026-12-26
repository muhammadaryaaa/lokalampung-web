import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrollProgressBar } from "@/components/MotionPrimitives";
import { TanyaLokaProvider } from "@/components/TanyaLokaProvider";
import { TanyaLokaWidget } from "@/components/TanyaLokaWidget";
import { getSiteUrl } from "@/lib/site-url";
import { PwaRegister } from "@/components/PwaRegister";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "LokaLampung — Ensiklopedia & Ekosistem Budaya Provinsi Lampung",
    template: "%s | LokaLampung",
  },
  description:
    "Platform digital interaktif untuk dokumentasi, pembelajaran, dan pelestarian budaya lokal Provinsi Lampung di 15 kabupaten/kota: adat Ruwa Jurai, sejarah, aksara Ka-Ga-Nga, peta budaya, dan permainan edukatif.",
  keywords: [
    "LokaLampung",
    "Budaya Lampung",
    "Kain Tapis",
    "Tari Sigeh Penguten",
    "Aksara Lampung",
    "Ruwa Jurai",
    "Pepadun",
    "Saibatin",
    "Provinsi Lampung",
  ],
  alternates: {
    canonical: "/",
    languages: { "id-ID": "/", "en-US": "/en" },
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    url: siteUrl,
    locale: "id_ID",
    siteName: "LokaLampung",
    title: "LokaLampung — Mengenal Lampung, Merawat Warisan, Menjaga Cerita",
    description:
      "Jelajahi kekayaan budaya Lampung melalui ensiklopedia terkurasi, peta 15 kabupaten/kota, scrollytelling sejarah, lab aksara, dan arena bermain edukatif.",
    images: [{ url: "/assets/photos/menara-siger.webp", width: 1600, height: 900, alt: "Menara Siger Lampung" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LokaLampung — Platform Budaya Provinsi Lampung",
    description: "Ensiklopedia budaya, peta 15 wilayah, sejarah interaktif, dan pembelajaran Aksara Lampung.",
    images: ["/assets/photos/menara-siger.webp"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "LokaLampung",
    url: siteUrl,
    description:
      "Platform Digital Interaktif untuk Dokumentasi, Pembelajaran, dan Pelestarian Pengetahuan Budaya Lokal Lampung.",
    inLanguage: "id-ID",
  };

  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-tapisGoldSoft/50 selection:text-tapisDeep min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PwaRegister />
        <TanyaLokaProvider>
          <ScrollProgressBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <TanyaLokaWidget />
        </TanyaLokaProvider>
      </body>
    </html>
  );
}
