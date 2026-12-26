"use client";

import { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { CULTURE_ENTRIES } from "@/data/cultures";
import { QUIZ_BANK } from "@/data/games";

const CATEGORIES = [...new Set(CULTURE_ENTRIES.map((e) => e.category))];

export default function MateriPage() {
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const entries = useMemo(() => CULTURE_ENTRIES.filter((e) => e.category === category).slice(0, 6), [category]);
  const questions = useMemo(
    () => QUIZ_BANK.filter((q) => entries.some((e) => e.slug === q.sourceSlug)).slice(0, 5),
    [entries]
  );
  return (
    <div className="pt-[68px] bg-ivory min-h-screen">
      <div className="tx-band-maroon print:hidden" aria-hidden="true" />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="print:hidden">
          <h1 className="font-serif text-4xl sm:text-5xl text-tapisDeep">Materi Ajar Siap Cetak</h1>
          <p className="text-sm text-gray-700 mt-2 max-w-2xl leading-relaxed">
            Pilih topik, lalu cetak atau simpan sebagai PDF. Lembar berisi ringkasan entri budaya
            dan soal latihan dari bank kuis LokaLampung, lengkap kunci jawaban untuk guru.
          </p>
          <div className="flex flex-wrap gap-2 mt-6">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Pilih topik materi"
              className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold min-w-[240px]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button type="button" onClick={() => window.print()} className="px-5 py-3 rounded-xl bg-tapisDeep text-tapisGoldSoft text-xs font-bold inline-flex items-center gap-2">
              <Printer className="w-4 h-4" /> Cetak / Simpan PDF
            </button>
          </div>
        </div>

        <article className="mt-8 bg-white rounded-2xl border border-tapisDeep/10 p-6 sm:p-10 print:border-0 print:p-0 print:mt-0">
          <p className="text-xs font-bold text-terracotta">LokaLampung · Materi Budaya Lampung</p>
          <h2 className="font-serif text-3xl text-tapisDeep mt-1">{category}</h2>
          <p className="text-xs text-gray-500 mt-1">Nama: ______________________ &nbsp; Kelas: ____________ &nbsp; Tanggal: ____________</p>
          <div className="mt-6 space-y-6">
            {entries.map((entry, i) => (
              <section key={entry.slug}>
                <h3 className="font-serif text-xl text-tapisDeep">{i + 1}. {entry.title}</h3>
                <p className="text-xs font-semibold text-terracotta mt-0.5">{entry.regionLabel} · Adat {entry.jurai}{entry.wbtbStatus ? ` · ${entry.wbtbStatus}` : ""}</p>
                <p className="text-sm text-gray-700 leading-relaxed mt-2">{entry.summary}</p>
                <p className="text-sm text-gray-700 leading-relaxed mt-1.5">{entry.philosophy}</p>
              </section>
            ))}
          </div>
          {questions.length > 0 && (
            <section className="mt-10 pt-6 border-t border-gray-200">
              <h3 className="font-serif text-2xl text-tapisDeep">Latihan</h3>
              <ol className="mt-4 space-y-5">
                {questions.map((q, i) => (
                  <li key={q.id} className="text-sm text-gray-800">
                    <p className="font-semibold">{i + 1}. {q.question}</p>
                    <ul className="mt-1.5 ml-5 space-y-1">
                      {q.options.map((opt, oi) => (
                        <li key={opt}>{"ABCD"[oi]}. {opt}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              <div className="mt-8 p-4 rounded-xl bg-ivory text-xs text-gray-700 print:bg-white print:border print:border-gray-300">
                <p className="font-bold text-tapisDeep">Kunci jawaban (untuk guru)</p>
                <p className="mt-1">
                  {questions.map((q, i) => `${i + 1}. ${"ABCD"[q.answerIndex]}`).join(" · ")}
                </p>
              </div>
            </section>
          )}
          <p className="text-[11px] text-gray-400 mt-10">Sumber: Ensiklopedia LokaLampung (lokalampung-web.vercel.app), disusun dari rujukan WBTb Kemendikbud, pemerintah daerah, dan publikasi akademik.</p>
        </article>
      </main>
    </div>
  );
}
