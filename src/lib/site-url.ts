/**
 * URL publik situs dari NEXT_PUBLIC_SITE_URL, dinormalisasi tanpa garis
 * miring di akhir agar sitemap, robots, dan metadata OpenGraph konsisten.
 * Di produksi (Vercel) isi dengan domain final, mis. https://lokalampung.vercel.app
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (raw || "http://localhost:3000").replace(/\/+$/, "");
}
