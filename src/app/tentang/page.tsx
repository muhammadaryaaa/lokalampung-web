import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, GraduationCap, Landmark, MapPin, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang LokaLampung",
  description:
    "Latar belakang, visi, misi, metode verifikasi data budaya, falsafah Piil Pesenggiri, dan profil tim pengembang LokaLampung (Kelompok HTML - How To Make Lumpia).",
};

const PIIL_VALUES = [
  {
    name: "Piil Pesenggiri",
    desc: "Harga diri, kehormatan, dan martabat moral yang dijaga melalui perbuatan baik serta tanggung jawab sosial.",
  },
  {
    name: "Bejuluk Beadek",
    desc: "Penghargaan atas identitas diri dan gelar adat (juluk/adok) sebagai pengingat menjaga nama baik keluarga dan masyarakat.",
  },
  {
    name: "Nemui Nyimah",
    desc: "Sikap terbuka, ramah, dan murah hati dalam menyambut tamu tanpa membeda-bedakan latar belakang.",
  },
  {
    name: "Nengah Nyappur",
    desc: "Kesediaan bergaul, berdiskusi, dan berbaur secara harmonis di tengah masyarakat majemuk.",
  },
  {
    name: "Sakai Sambayan",
    desc: "Semangat gotong royong dan tolong-menolong sukarela untuk kepentingan bersama.",
  },
];

const TEAM_MEMBERS = [
  { name: "Muhammad Arya Putra", nim: "24311121", role: "Arsitektur Web, Frontend & Integrasi Sistem" },
  { name: "Abid Nur Pratama", nim: "24311053", role: "Riset Budaya, Kurasi Data & Dokumentasi Sejarah" },
  { name: "Fauzy Restu Saputra", nim: "24311073", role: "UI/UX Design, Fitur Interaktif & Pengujian" },
];

export default function TentangPage() {
  return (
    <div className="bg-ivory min-h-screen">
      {/* Hero */}
      <section className="tapis-surface text-white pt-32 pb-16 relative overflow-hidden">
        <div
          className="siger-ornament hidden md:block absolute right-[4%] bottom-[12%] w-[min(40vw,480px)] aspect-[12/5] opacity-25 pointer-events-none"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <p className="flex items-center gap-3 text-sm font-semibold text-tapisGold">
            <span className="w-10 h-px bg-tapisGold" />
            Tentang LokaLampung
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-tight max-w-3xl mt-4">
            Merawat ingatan kolektif Lampung secara digital.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
            LokaLampung dibangun untuk menjembatani arsip budaya tradisional Provinsi Lampung dengan pengalaman web modern yang terbuka, edukatif, dan dapat dipertanggungjawabkan sumbernya.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-12 gap-14">
        {/* Falsafah Piil Pesenggiri */}
        <div className="lg:col-span-5">
          <h2 className="font-serif text-4xl text-tapisDeep">Falsafah Piil Pesenggiri</h2>
          <p className="mt-3 text-gray-700 leading-relaxed">
            Seluruh kurasi konten LokaLampung berpijak pada lima nilai utama masyarakat adat Lampung.
          </p>
          <ul className="mt-8 border-b border-tapisDeep/15">
            {PIIL_VALUES.map((item) => (
              <li key={item.name} className="py-4 border-t border-tapisDeep/15">
                <strong className="font-serif text-2xl font-normal text-tapisDeep block">
                  {item.name}
                </strong>
                <span className="text-sm text-gray-600 leading-relaxed">{item.desc}</span>
              </li>
            ))}
          </ul>
          {/* Dosen Pengampu, Institusi & Provinsi */}
          <div className="mt-10 space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-tapisDeep/10">
              <div className="flex items-center gap-2 text-tapisMaroon text-xs font-bold uppercase tracking-widest">
                <GraduationCap className="w-4 h-4" /> Dosen Pengampu
              </div>
              <h2 className="font-serif text-2xl text-tapisDeep mt-3">Budi Santosa, S.Kom., M.Kom.</h2>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                Dosen pengampu Mata Kuliah Pemrograman Web yang membimbing pengembangan platform LokaLampung.
              </p>
            </div>

            <a
              href="https://teknokrat.ac.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-white rounded-2xl p-6 border border-tapisDeep/10 hover:border-tapisGold transition-colors group"
            >
              <div className="flex items-center gap-2 text-tapisMaroon text-xs font-bold uppercase tracking-widest">
                <Landmark className="w-4 h-4" /> Institusi
              </div>
              <div className="flex items-center gap-4 mt-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/logo-teknokrat.png"
                  alt="Logo Universitas Teknokrat Indonesia"
                  className="h-16 w-auto shrink-0"
                  loading="lazy"
                />
                <div>
                  <h2 className="font-serif text-2xl text-tapisDeep leading-tight group-hover:text-tapisMaroon transition-colors">
                    Universitas Teknokrat Indonesia
                  </h2>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Fakultas Teknik dan Ilmu Komputer · Program Studi Sistem Informasi
                  </p>
                </div>
              </div>
            </a>

            <div className="bg-white rounded-2xl p-6 border border-tapisDeep/10 overflow-hidden relative">
              <div className="flex items-center gap-2 text-tapisMaroon text-xs font-bold uppercase tracking-widest">
                <MapPin className="w-4 h-4" /> Provinsi Lampung
              </div>
              <h2 className="font-serif text-2xl text-tapisDeep mt-3">Sang Bumi Ruwa Jurai</h2>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                LokaLampung mendokumentasikan warisan budaya 15 kabupaten/kota di Provinsi Lampung,
                dari pesisir Selat Sunda hingga dataran tinggi Lampung Barat.
              </p>
              <Link href="/peta" className="inline-block mt-3 text-xs font-bold text-tapisMaroon hover:underline">
                Jelajahi Peta Budaya Lampung →
              </Link>
            </div>
          </div>

        </div>

        {/* Visi, Misi & Metode Verifikasi */}
        <div className="lg:col-span-7 space-y-10">
          <div className="bg-white rounded-2xl p-7 border border-tapisDeep/10">
            <h2 className="font-serif text-3xl text-tapisDeep">Visi, Misi &amp; Ruang Lingkup</h2>
            <p className="mt-3 text-gray-700 leading-relaxed">
              Menjadikan warisan budaya di seluruh <strong>15 kabupaten/kota</strong> Provinsi Lampung mudah diakses oleh pelajar, peneliti, wisatawan, dan masyarakat luas tanpa penghalang akun login.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mt-5">
              <div className="p-4 rounded-xl bg-ivory">
                <h3 className="font-bold text-sm text-tapisDeep">Dokumentasi Berbasis Sumber</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  Mengutamakan data WBTb Kemendikbud, kajian BRIN, peraturan perundangan resmi, dan arsip daerah.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-ivory">
                <h3 className="font-bold text-sm text-tapisDeep">Transparansi Bukti Sejarah</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  Memisahkan temuan arkeologis, bukti tertulis, tradisi lisan, dan penafsiran sejarawan secara jelas.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-7 border border-tapisDeep/10">
            <h2 className="font-serif text-3xl text-tapisDeep mb-5">Prinsip Verifikasi</h2>
            <ol className="space-y-4">
              {[
                {
                  title: "Rujukan Primer & Lembaga Terpercaya",
                  desc: "Setiap entri mencantumkan rujukan lembaga, jurnal, atau publikasi resmi yang dapat ditelusuri ulang.",
                },
                {
                  title: "Menghormati Keragaman Pepadun & Saibatin",
                  desc: "Tidak menyamaratakan tradisi satu daerah ke seluruh provinsi; perbedaan dialek dan adat dicatat proporsional.",
                },
                {
                  title: "Moderasi Kontribusi Publik",
                  desc: "Kiriman masyarakat melalui halaman Kontribusi ditinjau terlebih dahulu sebelum masuk ke ensiklopedia.",
                },
              ].map((step, idx) => (
                <li key={step.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-tapisMaroon shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-tapisDeep">
                      {idx + 1}. {step.title}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Identitas Kelompok */}
          <div className="tapis-surface text-white rounded-2xl p-7">
            <div className="flex items-center gap-2 text-tapisGold text-xs font-bold uppercase tracking-widest">
              <Users className="w-4 h-4" /> Identitas Pengembang
            </div>
            <h2 className="font-serif text-3xl mt-2">Kelompok HTML — How To Make Lumpia</h2>
            <p className="text-sm text-white/80 mt-1">
              Proyek Mata Kuliah Pemrograman Web • Tema: Creative Industry
            </p>
            <div className="grid sm:grid-cols-3 gap-3 mt-5">
              {TEAM_MEMBERS.map((m) => (
                <div key={m.nim} className="p-4 rounded-xl bg-white/10 border border-white/15">
                  <p className="font-bold text-sm text-white">{m.name}</p>
                  <p className="text-xs text-tapisGoldSoft font-semibold mt-0.5">NPM {m.nim}</p>
                  <p className="text-[11px] text-white/75 mt-2">{m.role}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/kontribusi" className="btn-gold text-xs">
                Kirim Kontribusi Budaya
              </Link>
              <Link href="/budaya" className="btn-line-light text-xs">
                Jelajahi Ensiklopedia
              </Link>
            </div>
          </div>


          {/* Kredit & Lisensi Aset Aksara Lampung */}
          <div className="bg-white rounded-2xl p-7 border border-tapisDeep/10">
            <h2 className="font-serif text-3xl text-tapisDeep mb-4">Kredit &amp; Lisensi Aset Aksara</h2>
            <ul className="space-y-3 text-xs sm:text-sm text-gray-700">
              <li className="p-3.5 rounded-xl bg-ivory border border-tapisDeep/10">
                Font &ldquo;Aksara Lampung Unila&rdquo; v2 — Meizano Ardhi Muhammad Djausal, Universitas Lampung —{" "}
                <strong className="text-tapisDeep">GNU GPL-3.0</strong> —{" "}
                <a
                  href="https://github.com/meizano/lampung"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-tapisMaroon underline break-all"
                >
                  https://github.com/meizano/lampung
                </a>
              </li>
              <li className="p-3.5 rounded-xl bg-ivory border border-tapisDeep/10">
                Foto tabel &ldquo;Induk Aksara Lampung&rdquo; (foto bagan + ubin foto) — Dr. Eng. Admi Syarif —{" "}
                <strong className="text-tapisDeep">CC BY-SA 4.0</strong> —{" "}
                <a
                  href="https://commons.wikimedia.org/wiki/File:Induk_Aksara_Lampung.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-tapisMaroon underline break-all"
                >
                  https://commons.wikimedia.org/wiki/File:Induk_Aksara_Lampung.jpg
                </a>
              </li>
              <li className="p-3.5 rounded-xl bg-ivory border border-tapisDeep/10">
                Foto papan ketik — Adi yuza —{" "}
                <strong className="text-tapisDeep">CC BY-SA 3.0</strong> —{" "}
                <a
                  href="https://commons.wikimedia.org/wiki/File:Keyboard_Lampung_Script.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-tapisMaroon underline break-all"
                >
                  https://commons.wikimedia.org/wiki/File:Keyboard_Lampung_Script.jpg
                </a>
              </li>
              <li className="p-3.5 rounded-xl bg-sand/40 border border-tapisDeep/10 text-gray-600">
                <strong>Fotografi Dokumentasi &amp; Data Geospasial Tambahan:</strong>{" "}
                Foto situs Pugung Raharjo (BPCB Banten, Domain Publik), Batu Brak (Rini milia fitriani, CC BY-SA 4.0), Masjid Baitus Shobur Tubaba (Uda.irawansyah, CC BY-SA 4.0), Nuwo Sesat (RaiyaniM, CC BY-SA 4.0), Tari Melinting (Madereza, CC BY-SA 4.0), Talo Balak Sekala Brak (Ahmad suro, CC BY-SA 4.0), Budaya Sekura (Delta Lampung, CC BY-SA 4.0), Cagak Lamban Saibatin (Nadia Khumairatun Nisa, CC BY-SA 4.0), Museum Ketransmigrasian (Domain Publik), dan Anak Krakatau (Raviansyah Jawindra, CC BY-SA 4.0) melalui Wikimedia Commons; serta batas administratif 15 kabupaten/kota Provinsi Lampung dari{" "}
                <a
                  href="https://github.com/ghapsara/indonesia-atlas"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-tapisMaroon underline"
                >
                  Indonesia Atlas
                </a>
                .
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
