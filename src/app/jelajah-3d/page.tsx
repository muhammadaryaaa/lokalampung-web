import type { Metadata } from "next";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { REGIONS_15 } from "@/data/regions";
import { EVIDENCE_LABELS, SEJARAH_CHAPTERS } from "@/data/sejarah";
import * as S from "@/data/sources";
import World3D, { type Poi } from "@/features/world3d/World3D";

export const metadata: Metadata = {
  title: "Jelajahi 3D",
  description: "Jelajahi dunia virtual budaya Lampung: 15 portal wilayah dan koleksi budaya.",
};

const ARTIFACTS = ["kain-tapis-lampung", "siger-mahkota-lampung", "gamolan-pekhing", "nuwo-sesat", "lamban-pesagi"];

export default function Page() {
  const all = Object.values(S).flatMap((v) => (Array.isArray(v) ? v : Object.values(v as object))) as { id: string; title: string; url: string }[];
  const artifacts: Poi[] = ARTIFACTS.flatMap((slug) => {
    const e = CULTURE_ENTRIES.find((c) => c.slug === slug);
    if (!e) return [];
    return [{
      id: slug, kind: "artefak", name: e.title, text: e.summary, image: e.image,
      note: [e.regionLabel, e.verificationStatus, e.imageType === "ilustrasi-ai" ? "Gambar: ilustrasi AI, bukan dokumentasi" : e.imageCaption].join(" · "),
      links: [{ label: "Buka di Ensiklopedia", href: `/budaya/${slug}` }],
      sources: all.filter((s) => e.sourceIds.includes(s?.id)).map((s) => ({ label: s.title, href: s.url })),
    }];
  });
  const portals: Poi[] = REGIONS_15.map((r) => ({
    id: r.id, kind: "portal", name: r.name, text: r.summary,
    note: `${r.dialect} · Unggulan: ${r.culturalHighlights.join(", ")}`,
    links: [
      { label: "Lihat di Peta", href: `/peta?wilayah=${r.id}` },
      ...CULTURE_ENTRIES.filter((c) => c.regionIds.includes(r.id)).slice(0, 4).map((c) => ({ label: c.title, href: `/budaya/${c.slug}` })),
    ],
    sources: [],
  }));
  const sites = SEJARAH_CHAPTERS.flatMap((c) => c.sites);
  const chapters: Poi[] = SEJARAH_CHAPTERS.map((c, i) => {
    const answer = c.sites[0];
    const others = [...new Set(sites.filter((s) => !c.sites.includes(s)))];
    const options = [others[i % others.length], others[(i + 4) % others.length]];
    options.splice(i % 3, 0, answer);
    return {
      id: `bab-${i}`, kind: "sejarah", name: `Bab ${i + 1}: ${c.short}`, text: c.title,
      note: `${c.range} · Tugu di dunia 3D adalah visualisasi interpretatif`, image: c.image,
      body: c.body.map((b) => ({ label: EVIDENCE_LABELS[b.kind], text: b.text })),
      quiz: { options, answer },
      links: [{ label: "Buka halaman Sejarah", href: "/sejarah" }],
      sources: all.filter((s) => c.sourceIds.includes(s?.id)).map((s) => ({ label: s.title, href: s.url })),
    };
  });
  return <World3D pois={[...chapters, ...artifacts, ...portals]} />;
}
