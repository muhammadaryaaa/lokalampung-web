import Link from "next/link";
import { CULTURE_ENTRIES } from "@/data/cultures";

export function Footer() {
  return (
    <footer className="tapis-surface text-white relative">
      <div className="tx-band-gold" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <svg
                className="w-7 h-7 text-tapisGold"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2L14.5 9L19 5L17.5 12L22 10L19 17H5L2 10L6.5 12L5 5L9.5 9L12 2ZM5 19H19V21H5V19Z" />
              </svg>
              <span className="font-serif text-2xl text-white">LokaLampung</span>
            </div>
            <p className="mt-4 text-sm text-white/80 leading-relaxed">
              Platform digital interaktif untuk dokumentasi, pembelajaran, dan pelestarian pengetahuan budaya lokal seluruh 15 kabupaten/kota di Provinsi Lampung.
            </p>
            <p className="mt-3 text-xs text-tapisGoldSoft font-semibold">
              Sang Bumi Ruwa Jurai • Piil Pesenggiri
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-tapisGold mb-4">
              Jelajahi Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link href="/sejarah" className="hover:text-tapisGoldSoft transition-colors">Sejarah Lampung</Link></li>
              <li><Link href="/budaya" className="hover:text-tapisGoldSoft transition-colors">Ensiklopedia Budaya ({CULTURE_ENTRIES.length} Entri)</Link></li>
              <li><Link href="/peta" className="hover:text-tapisGoldSoft transition-colors">Peta 15 Kabupaten/Kota</Link></li>
              <li><Link href="/galeri" className="hover:text-tapisGoldSoft transition-colors">Galeri Dokumentasi</Link></li>
              <li><Link href="/cari" className="hover:text-tapisGoldSoft transition-colors">Pencarian Global &amp; Tanya Loka</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-tapisGold mb-4">
              Pembelajaran &amp; Interaksi
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link href="/belajar" className="hover:text-tapisGoldSoft transition-colors">Belajar Bahasa &amp; Aksara Ka-Ga-Nga</Link></li>
              <li><Link href="/bermain" className="hover:text-tapisGoldSoft transition-colors">Arena Bermain (6 Minigame)</Link></li>
              <li><Link href="/kontribusi" className="hover:text-tapisGoldSoft transition-colors">Kontribusi &amp; Koreksi Budaya</Link></li>
              <li><Link href="/tentang" className="hover:text-tapisGoldSoft transition-colors">Tentang &amp; Prinsip Verifikasi</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-tapisGold mb-4">
              Tim Pengembang
            </h3>
            <p className="text-sm font-semibold text-white">
              Kelompok HTML — How To Make Lumpia
            </p>
            <p className="text-xs text-white/75 mt-1">
              Pemrograman Web • Tema Creative Industry
            </p>
            <ul className="mt-3 space-y-1 text-xs text-white/75">
              <li>Muhammad Arya Putra — 24311121</li>
              <li>Abid Nur Pratama — 24311053</li>
              <li>Fauzy Restu Saputra — 24311073</li>
            </ul>
            <p className="mt-4 text-xs text-white/75">
              Dosen Pengampu Pemrograman Web
            </p>
            <p className="text-sm font-semibold text-white">
              Budi Santosa, S.Kom., M.Kom.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <a
            href="https://teknokrat.ac.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-white/5 border border-white/10 px-5 py-4 hover:border-tapisGold/60 transition-colors"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/logo-teknokrat.png"
              alt="Logo Universitas Teknokrat Indonesia"
              className="h-14 w-auto shrink-0 rounded-lg bg-white p-1"
              loading="lazy"
            />
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-tapisGold">
                Institusi
              </span>
              <span className="mt-0.5 block text-sm font-semibold leading-snug text-white">
                Universitas Teknokrat Indonesia
              </span>
              <span className="block text-xs text-white/70">
                Fakultas Teknik dan Ilmu Komputer · Program Studi Sistem Informasi
              </span>
            </span>
          </a>
          <Link
            href="/peta"
            className="flex items-center gap-4 rounded-2xl bg-white/5 border border-white/10 px-5 py-4 hover:border-tapisGold/60 transition-colors"
          >
            <svg className="w-10 h-10 shrink-0 text-tapisGold" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2L14.5 9L19 5L17.5 12L22 10L19 17H5L2 10L6.5 12L5 5L9.5 9L12 2ZM5 19H19V21H5V19Z" />
            </svg>
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-tapisGold">
                Provinsi Lampung
              </span>
              <span className="mt-0.5 block text-sm font-semibold leading-snug text-white">
                Sang Bumi Ruwa Jurai
              </span>
              <span className="block text-xs text-white/70">
                Warisan budaya 15 kabupaten/kota Provinsi Lampung
              </span>
            </span>
          </Link>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/70">
          <p>© {new Date().getFullYear()} LokaLampung. Akses publik terbuka tanpa akun pengguna.</p>
          <p>Progres belajar &amp; favorit disimpan secara lokal di peramban Anda.</p>
        </div>
      </div>
    </footer>
  );
}
