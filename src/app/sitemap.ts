import type { MetadataRoute } from "next";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  // Catatan: /admin/* sengaja tidak dimasukkan (panel moderasi internal).
  const staticRoutes = [
    "",
    "/sejarah",
    "/budaya",
    "/peta",
    "/belajar",
    "/bermain",
    "/galeri",
    "/tentang",
    "/kontribusi",
    "/cari",
    "/jelajah",
    "/materi",
    "/kontribusi/masyarakat",
    "/en",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-12-08"),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const cultureRoutes = CULTURE_ENTRIES.map((c) => ({
    url: `${baseUrl}/budaya/${c.slug}`,
    lastModified: new Date(c.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...cultureRoutes];
}
