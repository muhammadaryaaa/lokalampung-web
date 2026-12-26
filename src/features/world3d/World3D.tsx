"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadProgress, saveProgress, type LocalProgressState } from "@/lib/progress";
import type { Input } from "./engine";

type L = { label: string; href: string };
export type Poi = { id: string; kind: "portal" | "artefak" | "sejarah"; body?: { label: string; text: string }[]; quiz?: { options: string[]; answer: string }; name: string; text: string; note: string; image?: string; links: L[]; sources: L[] };
type Saved = LocalProgressState & { discovered3d?: string[]; history3d?: number };
const BTN = "rounded-full bg-tapisDeep/90 text-ivory px-4 py-2 text-sm font-semibold border border-[#d4af37]/60";
const GUIDE: Poi = {
  id: "pemandu", kind: "artefak", name: "Pemandu LokaLampung",
  text: "Tabik pun. Lingkar gerbang berisi 15 kabupaten/kota, dan di utara ada lima koleksi budaya. Dekati lalu tekan E. Bentuk bangunan dan Siger di dunia ini adalah visualisasi interpretatif.",
  note: "Panduan permainan", links: [{ label: "Sejarah Lampung", href: "/sejarah" }], sources: [],
};

export default function World3D({ pois }: { pois: Poi[] }) {
  const [state, setState] = useState<"intro" | "loading" | "play" | "gagal">("intro");
  const [near, setNear] = useState<string | null>(null);
  const [open, setOpen] = useState<Poi | "peta" | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [done, setDone] = useState(0);
  const [quiz, setQuiz] = useState<"off" | "tanya" | "salah">("off");
  const journey = useRef(false);
  const [pop, setPop] = useState(0);
  const [mute, setMute] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const world = useRef<{ goTo(id: string): void; dispose(): void } | null>(null);
  const input = useRef<Input>({ x: 0, y: 0, run: false, jump: false });
  const paused = useRef(false);
  paused.current = open !== null;
  const find = useCallback((id: string | null) => (id === "pemandu" ? GUIDE : pois.find((p) => p.id === id)), [pois]);

  useEffect(() => {
    const s = loadProgress() as Saved;
    setFound(s.discovered3d ?? []);
    setXp(s.xp);
    setDone(s.history3d ?? 0);
  }, []);

  useEffect(() => {
    if (state !== "loading") return;
    let dead = false;
    import("./engine")
      .then(({ createWorld }) => {
        if (dead) return;
        world.current = createWorld(host.current!, map.current!, pois, input.current, setNear, () => paused.current);
        setState("play");
        if (journey.current) world.current.goTo(`bab-${Math.min((loadProgress() as Saved).history3d ?? 0, 5)}`);
      })
      .catch(() => setState("gagal"));
    return () => { dead = true; };
  }, [state, pois]);
  useEffect(() => () => world.current?.dispose(), []);

  const interact = useCallback(() => {
    const p = find(near);
    if (!p) return;
    setOpen(p);
    setQuiz("off");
    const s = loadProgress() as Saved;
    const seen = s.discovered3d ?? [];
    if (p.id !== "pemandu" && p.kind !== "sejarah" && !seen.includes(p.id)) {
      const next: Saved = { ...s, xp: s.xp + 10, discovered3d: [...seen, p.id] };
      saveProgress(next);
      setFound(next.discovered3d!);
      setXp(next.xp);
      reward(10);
    }
  }, [near, find, mute]);

  const reward = (gain: number) => {
    setPop(gain);
    setTimeout(() => setPop(0), 1400);
    if (mute) return;
    const ctx = (audio.current ??= new AudioContext());
    [660, 880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator(), v = ctx.createGain(), at = ctx.currentTime + i * 0.09;
      o.frequency.value = f;
      v.gain.setValueAtTime(0.12, at);
      v.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
      o.connect(v).connect(ctx.destination);
      o.start(at); o.stop(at + 0.3);
    });
  };
  const travel = (i: number) => { setOpen(null); world.current?.goTo(`bab-${Math.min(i, 5)}`); };
  const answer = (i: number, ok: boolean) => {
    if (!ok) return setQuiz("salah");
    const s = loadProgress() as Saved;
    const next: Saved = { ...s, xp: s.xp + (i === (s.history3d ?? 0) ? 20 : 0), history3d: Math.max(s.history3d ?? 0, i + 1) };
    saveProgress(next);
    setXp(next.xp);
    setDone(next.history3d!);
    if (next.xp > s.xp) reward(20);
    setQuiz("off");
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "Escape") setOpen((o) => (o ? null : "peta"));
      if (e.code === "KeyE" && !open) interact();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [interact, open]);

  const joy = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const c = (v: number) => Math.max(-1, Math.min(1, v));
    input.current.x = c((e.clientX - r.left - r.width / 2) / 45);
    input.current.y = c(-(e.clientY - r.top - r.height / 2) / 45);
  };
  const release = () => { input.current.x = input.current.y = 0; };
  const count = (k: Poi["kind"]) => pois.filter((p) => p.kind === k && found.includes(p.id)).length;
  const total = (k: Poi["kind"]) => pois.filter((p) => p.kind === k).length;

  if (state === "intro" || state === "gagal")
    return (
      <div className="pt-[68px] min-h-screen bg-tapisDeep text-ivory">
        <div className="max-w-3xl mx-auto px-5 py-14">
          <h1 className="font-serif text-4xl sm:text-5xl">LokaLampung 3D Heritage World</h1>
          <p className="mt-4 leading-relaxed">Berjalan di Sang Bumi Ruwa Jurai, kunjungi 15 gerbang wilayah, dan temukan koleksi budaya.</p>
          {state === "intro" ? (
            <>
              <button className={`${BTN} mt-6 bg-tapisMaroon`} onClick={() => setState("loading")}>Mulai Jelajah</button>
              <button className={`${BTN} mt-6 ml-2`} onClick={() => { journey.current = true; setState("loading"); }}>Historical Journey</button>
              <p className="mt-4 text-sm opacity-80">WASD/panah bergerak, Shift lari, Spasi lompat, E interaksi, Esc peta, seret untuk memutar kamera. Di ponsel gunakan joystick.</p>
            </>
          ) : (
            <>
              <p className="mt-6" role="alert">Perangkat ini tidak dapat menampilkan 3D. Jelajahi wilayah lewat daftar berikut.</p>
              <ul className="mt-4 grid sm:grid-cols-2 gap-2">
                {pois.filter((p) => p.kind === "portal").map((p) => (
                  <li key={p.id}><Link className="underline" href={p.links[0].href}>{p.name}</Link></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    );

  return (
    <div className="fixed inset-0 z-[9999] select-none bg-tapisDeep">
      <div ref={host} className="absolute inset-0" />
      {state === "loading" && <p className="absolute inset-0 grid place-items-center text-ivory">Memuat dunia 3D…</p>}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-start gap-2 pointer-events-none">
        <div className="rounded-xl bg-tapisDeep/85 text-ivory text-xs p-3 leading-5">
          <b>{xp} XP</b><br />Gerbang wilayah {count("portal")}/{total("portal")}<br />Koleksi budaya {count("artefak")}/{total("artefak")}
          <br />Bab sejarah {done}/6{done === 6 && <><br /><b>Lencana: Penjelajah Sejarah</b></>}
          {found.length === total("portal") + total("artefak") && <><br /><b>Lencana: Penjelajah Ruwa Jurai</b></>}
        </div>
        <canvas ref={map} width={120} height={120} className="rounded-full bg-tapisDeep/80 border border-[#d4af37] w-24 h-24 sm:w-[120px] sm:h-[120px]" />
      </div>
      <div className="absolute top-28 right-3 sm:top-36 flex flex-col gap-2 items-end">
        <button className={BTN} onClick={() => setOpen("peta")}>Peta</button>
        <button className={BTN} onClick={() => travel(done)}>Sejarah</button>
        <button className={BTN} aria-pressed={mute} onClick={() => setMute(!mute)}>{mute ? "Suara mati" : "Suara aktif"}</button>
        <Link className={BTN} href="/">Keluar</Link>
      </div>
      {near && !open && <button className={`${BTN} absolute bottom-44 left-1/2 -translate-x-1/2 whitespace-nowrap`} onClick={interact}>E · {find(near)?.name}</button>}
      <div className="absolute bottom-6 left-5 w-28 h-28 rounded-full border-2 border-ivory/70 bg-black/20 touch-none grid place-items-center text-ivory text-xs"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); joy(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) joy(e); }}
        onPointerUp={release} onPointerCancel={release}>Gerak</div>
      <div className="absolute bottom-6 right-4 flex gap-2">
        <button className={`${BTN} touch-none`} onPointerDown={() => (input.current.run = true)} onPointerUp={() => (input.current.run = false)} onPointerCancel={() => (input.current.run = false)} onPointerLeave={() => (input.current.run = false)}>Lari</button>
        <button className={BTN} onPointerDown={() => (input.current.jump = true)}>Lompat</button>
      </div>
      {pop > 0 && <p role="status" className="absolute top-1/3 inset-x-0 z-10 text-center font-serif text-4xl text-[#d4af37] drop-shadow-lg pointer-events-none motion-safe:animate-bounce">+{pop} XP</p>}
      {open && (
        <div role="dialog" aria-modal="true" className="absolute inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:w-[400px] max-h-[75%] sm:max-h-none overflow-y-auto bg-ivory text-tapisDeep p-5 select-text">
          <button className={BTN} onClick={() => setOpen(null)}>Tutup</button>
          {open === "peta" ? (
            <ul className="mt-4 divide-y">
              {[GUIDE, ...pois].map((p) => (
                <li key={p.id}><button className="w-full text-left py-2 text-sm" onClick={() => { world.current?.goTo(p.id); setOpen(null); }}>{p.name}{found.includes(p.id) && " · sudah ditemukan"}</button></li>
              ))}
            </ul>
          ) : open.kind === "sejarah" && Number(open.id.slice(4)) > done ? (
            <div className="mt-4">
              <p className="text-sm">{open.name} masih terkunci. Selesaikan Bab {done + 1} dulu.</p>
              <button className={`${BTN} mt-3`} onClick={() => travel(done)}>Ke Bab {done + 1}</button>
            </div>
          ) : quiz !== "off" && open.quiz ? (
            <div className="mt-4">
              <h2 className="font-serif text-2xl">Lokasi mana yang tercatat di {open.name}?</h2>
              {open.quiz.options.map((o) => <button key={o} className={`${BTN} block w-full mt-3`} onClick={() => answer(Number(open.id.slice(4)), o === open.quiz!.answer)}>{o}</button>)}
              {quiz === "salah" && <p className="mt-3 text-sm" role="alert">Belum tepat, coba lagi.</p>}
              <button className="mt-3 text-sm underline" onClick={() => setQuiz("off")}>Baca ulang bab</button>
            </div>
          ) : (
            <>
              <h2 className="font-serif text-3xl mt-4">{open.name}</h2>
              {open.image && <img src={open.image} alt={open.name} className="mt-3 w-full rounded-lg" />}
              <p className="mt-3 text-sm leading-relaxed">{open.text}</p>
              <p className="mt-2 text-xs opacity-70">{open.note}</p>
              {open.body?.map((b) => <p key={b.text} className="mt-3 text-sm leading-relaxed"><b className="block text-xs text-tapisMaroon">{b.label}</b>{b.text}</p>)}
              {open.quiz && (Number(open.id.slice(4)) < done
                ? <button className={`${BTN} mt-4`} onClick={() => travel(Number(open.id.slice(4)) + 1)}>{open.id === "bab-5" ? "Kembali ke bab terakhir" : "Selesai · Lanjut bab berikutnya"}</button>
                : <button className={`${BTN} mt-4`} onClick={() => setQuiz("tanya")}>Jawab kuis bab</button>)}
              <ul className="mt-4 text-sm space-y-1">{open.links.map((l) => <li key={l.href}><Link className="underline font-semibold" href={l.href}>{l.label}</Link></li>)}</ul>
              {open.sources.length > 0 && <><h3 className="mt-4 text-sm font-bold">Sumber</h3><ul className="text-xs space-y-1">{open.sources.map((l) => <li key={l.href}><a className="underline" href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul></>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
