import type { Metadata } from "next";
import AdminKontribusiClient from "./AdminKontribusiClient";

// Panel moderasi internal: jangan pernah terindeks mesin pencari
// (juga diblokir di src/app/robots.ts pada /admin/).
export const metadata: Metadata = {
  title: "Moderasi Kontribusi",
  description: "Panel moderasi internal antrean kontribusi budaya LokaLampung.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminKontribusiPage() {
  return <AdminKontribusiClient />;
}
