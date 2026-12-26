export type JuraiVariant = "Pepadun" | "Saibatin" | "Pepadun & Saibatin" | "Campuran";

export interface JuraiVisualToken {
  label: string;
  sublabel: string;
  badgeClass: string;
  accentBorderClass: string;
  surfaceClass: string;
  pillClass: string;
  accentColor: string;
}

/**
 * Konvensi warna visual desain LokaLampung (bukan simbol adat resmi):
 * - Pepadun: Marun Tapis + Emas + Krem
 * - Saibatin: Biru Laut Selat Sunda + Gading + Perak (dengan Marun penghubung)
 * - Campuran / Pepadun & Saibatin: Terakota + Emas
 */
export function getJuraiTokens(jurai: string): JuraiVisualToken {
  if (jurai === "Saibatin") {
    return {
      label: "Saibatin",
      sublabel: "Tradisi Pesisir & Sekala Brak",
      badgeClass: "bg-laut/12 text-laut border border-laut/25",
      accentBorderClass: "border-t-4 border-t-laut",
      surfaceClass: "saibatin-surface text-white",
      pillClass: "bg-laut text-white",
      accentColor: "#1F5F7A",
    };
  }
  if (jurai === "Pepadun") {
    return {
      label: "Pepadun",
      sublabel: "Tradisi Pedalaman & Begawi",
      badgeClass: "bg-tapisMaroon/10 text-tapisMaroon border border-tapisMaroon/25",
      accentBorderClass: "border-t-4 border-t-tapisMaroon",
      surfaceClass: "tapis-surface text-white",
      pillClass: "bg-tapisDeep text-tapisGoldSoft",
      accentColor: "#5A161D",
    };
  }
  return {
    label: jurai,
    sublabel: "Pertemuan Pepadun & Saibatin",
    badgeClass: "bg-tapisGoldSoft/40 text-tapisDeep border border-tapisGold/40",
    accentBorderClass: "border-t-4 border-t-tapisGold",
    surfaceClass: "tapis-surface text-white",
    pillClass: "bg-terracotta text-white",
    accentColor: "#B84A39",
  };
}
