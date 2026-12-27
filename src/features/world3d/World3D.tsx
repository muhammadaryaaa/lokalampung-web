"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compass, MapPin, Moon, ScrollText, Sun, Sunset, Volume2, VolumeX, X } from "lucide-react";
import { useTanyaLoka } from "@/components/TanyaLokaProvider";
import { buildWorldDialogCatalog, type WorldDialogEntry } from "@/data/world3d-dialogs";
import { loadProgress, saveProgress, type LocalProgressState } from "@/lib/progress";
import { DialogBox } from "./DialogBox";
import type { Input, WorldHandle, WorldMood } from "./engine";
import { SpeechBubbles, type BubbleProjection } from "./SpeechBubbles";

type L = { label: string; href: string };
export type Poi = {
  id: string;
  kind: "portal" | "artefak" | "sejarah";
  body?: { label: string; text: string }[];
  quiz?: { options: string[]; answer: string };
  name: string;
  text: string;
  note: string;
  image?: string;
  links: L[];
  sources: L[];
};
type Saved = LocalProgressState & { discovered3d?: string[]; history3d?: number; talked3d?: string[] };

const BTN =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2B0C10]/95 text-[#F7F4EC] px-3.5 py-2 text-xs sm:text-sm font-semibold border border-[#D4AF37]/70 hover:bg-[#5A161D] transition-colors min-h-[38px]";

const MOOD_ORDER: WorldMood[] = ["pagi", "senja", "malam"];
const MOOD_LABEL: Record<WorldMood, string> = { pagi: "Pagi", senja: "Senja", malam: "Malam" };

export default function World3D({ pois }: { pois: Poi[] }) {
  const { openWithQuestion, setCustomPageMeta, open: tanyaOpen } = useTanyaLoka();
  const dialogCatalog = useMemo(() => buildWorldDialogCatalog(), []);
  const dialogEntries = useMemo(() => Object.values(dialogCatalog), [dialogCatalog]);
  const activeIdSet = useMemo(() => new Set(dialogEntries.map((d) => d.id)), [dialogEntries]);
  const portals = useMemo(() => pois.filter((p) => p.kind === "portal"), [pois]);

  const [state, setState] = useState<"intro" | "loading" | "play" | "gagal">("intro");
  const [near, setNear] = useState<string | null>(null);
  const [open, setOpen] = useState<WorldDialogEntry | "peta" | "misi" | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [talked, setTalked] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [done, setDone] = useState(0);
  const [quiz, setQuiz] = useState<"off" | "tanya" | "salah">("off");
  const [mood, setMood] = useState<WorldMood>("pagi");
  const journey = useRef(false);
  const [pop, setPop] = useState(0);
  const [mute, setMute] = useState(false);

  const audio = useRef<AudioContext | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const world = useRef<WorldHandle | null>(null);
  const input = useRef<Input>({ x: 0, y: 0, run: false, jump: false });
  const bubbleNodes = useRef(new Map<string, HTMLButtonElement>());
  const paused = useRef(false);
  paused.current = open !== null || tanyaOpen;

  const findDialog = useCallback(
    (id: string | null) => (id ? dialogCatalog[id] ?? null : null),
    [dialogCatalog]
  );

  // Quest exclamation badges
  const questIds = useMemo(() => {
    const s = new Set<string>();
    if (!talked.includes("pemandu")) s.add("pemandu");
    for (const d of dialogEntries) {
      if ((d.kind === "portal" || d.kind === "artefak") && !found.includes(d.id)) {
        s.add(d.id);
      }
      if (d.kind === "sejarah" && d.quiz && d.quiz.chapterIndex === done) {
        s.add(d.id);
      }
    }
    return s;
  }, [dialogEntries, found, talked, done]);

  const registerBubbleNode = useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) bubbleNodes.current.set(id, el);
    else bubbleNodes.current.delete(id);
  }, []);

  const updateBubbles = useCallback((items: BubbleProjection[]) => {
    const visibleMap = new Map<string, BubbleProjection>();
    for (const item of items) visibleMap.set(item.id, item);

    bubbleNodes.current.forEach((node, id) => {
      const info = visibleMap.get(id);
      if (!info || !info.visible) {
        node.style.opacity = "0";
        node.style.pointerEvents = "none";
        node.style.transform = "translate3d(-9999px,-9999px,0)";
        return;
      }
      node.style.opacity = "1";
      node.style.pointerEvents = "auto";
      node.style.transform = `translate3d(${Math.round(info.x)}px, ${Math.round(info.y)}px, 0) translate(-50%, -100%)`;
    });
  }, []);

  useEffect(() => {
    const s = loadProgress() as Saved;
    setFound(s.discovered3d ?? []);
    setTalked(s.talked3d ?? []);
    setXp(s.xp);
    setDone(s.history3d ?? 0);
  }, []);

  // Camera focus sync
  useEffect(() => {
    if (open && open !== "peta" && open !== "misi") {
      world.current?.focusOn(open.id);
    } else {
      world.current?.focusOn(null);
    }
  }, [open]);

  // Mood sync
  useEffect(() => {
    world.current?.setMood(mood);
  }, [mood]);

  // Lock both html & body scroll while fullscreen 3D world is active (fixes mobile 10px scrollbar)
  useEffect(() => {
    if (state !== "loading" && state !== "play") return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [state]);

  useEffect(() => () => setCustomPageMeta(null), [setCustomPageMeta]);

  useEffect(() => {
    if (state !== "loading") return;
    let dead = false;
    import("./engine")
      .then(({ createWorld }) => {
        if (dead) return;
        world.current = createWorld(host.current!, map.current!, pois, input.current, {
          onNear: setNear,
          paused: () => paused.current,
          onBubbles: updateBubbles,
        });
        setState("play");
        if (journey.current) world.current.goTo(`bab-${Math.min((loadProgress() as Saved).history3d ?? 0, 5)}`);
      })
      .catch(() => setState("gagal"));
    return () => {
      dead = true;
    };
  }, [state, pois, updateBubbles]);

  useEffect(() => () => world.current?.dispose(), []);

  const reward = useCallback(
    (gain: number) => {
      setPop(gain);
      setTimeout(() => setPop(0), 1400);
      if (mute) return;
      try {
        const ctx = (audio.current ??= new AudioContext());
        [660, 880, 1320].forEach((f, i) => {
          const o = ctx.createOscillator(),
            v = ctx.createGain(),
            at = ctx.currentTime + i * 0.09;
          o.frequency.value = f;
          v.gain.setValueAtTime(0.12, at);
          v.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
          o.connect(v).connect(ctx.destination);
          o.start(at);
          o.stop(at + 0.3);
        });
      } catch {
        // Ignore audio errors
      }
    },
    [mute]
  );

  const openDialogForId = useCallback(
    (id: string | null) => {
      const entry = findDialog(id);
      if (!entry) return;
      setOpen(entry);
      setQuiz("off");

      const s = loadProgress() as Saved;
      const seen = s.discovered3d ?? [];
      const seenTalk = s.talked3d ?? [];
      const nextTalk = seenTalk.includes(entry.id) ? seenTalk : [...seenTalk, entry.id];
      const isDiscoverable = entry.kind === "portal" || entry.kind === "artefak";

      if (isDiscoverable && !seen.includes(entry.id)) {
        const next: Saved = {
          ...s,
          xp: s.xp + 10,
          discovered3d: [...seen, entry.id],
          talked3d: nextTalk,
        };
        saveProgress(next);
        setFound(next.discovered3d!);
        setTalked(nextTalk);
        setXp(next.xp);
        reward(10);
      } else if (nextTalk.length !== seenTalk.length) {
        const next: Saved = { ...s, talked3d: nextTalk };
        saveProgress(next);
        setTalked(nextTalk);
      }
    },
    [findDialog, reward]
  );

  const interact = useCallback(() => openDialogForId(near), [near, openDialogForId]);

  const travel = (i: number) => {
    setOpen(null);
    world.current?.goTo(`bab-${Math.min(i, 5)}`);
  };

  const answer = (i: number, ok: boolean) => {
    if (!ok) return setQuiz("salah");
    const s = loadProgress() as Saved;
    const next: Saved = {
      ...s,
      xp: s.xp + (i === (s.history3d ?? 0) ? 20 : 0),
      history3d: Math.max(s.history3d ?? 0, i + 1),
    };
    saveProgress(next);
    setXp(next.xp);
    setDone(next.history3d!);
    if (next.xp > s.xp) reward(20);
    setQuiz("off");
  };

  const handleAskTanyaLoka = useCallback(
    (prompt: string, contextLabel: string) => {
      setCustomPageMeta({
        label: `Jelajahi 3D · ${contextLabel}`,
        contextPrompt: `Pengguna sedang menjelajahi dunia 3D LokaLampung dan berinteraksi dengan "${contextLabel}".`,
        suggestions: [prompt],
      });
      openWithQuestion(prompt);
    },
    [openWithQuestion, setCustomPageMeta]
  );

  const cycleMood = () => {
    setMood((cur) => MOOD_ORDER[(MOOD_ORDER.indexOf(cur) + 1) % MOOD_ORDER.length]);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (tanyaOpen) return;
      if (e.code === "Escape") setOpen((o) => (o ? null : "peta"));
      if (e.code === "KeyE" && !open) interact();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [interact, open, tanyaOpen]);

  const joy = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const c = (v: number) => Math.max(-1, Math.min(1, v));
    input.current.x = c((e.clientX - r.left - r.width / 2) / 45);
    input.current.y = c(-(e.clientY - r.top - r.height / 2) / 45);
  };
  const release = () => {
    input.current.x = input.current.y = 0;
  };
  const count = (k: Poi["kind"]) => pois.filter((p) => p.kind === k && found.includes(p.id)).length;
  const total = (k: Poi["kind"]) => pois.filter((p) => p.kind === k).length;
  const benangCount = count("portal");

  if (state === "intro" || state === "gagal")
    return (
      <div className="pt-[68px] min-h-screen bg-[#2B0C10] text-[#F7F4EC] relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-65"
          style={{
            backgroundImage: "var(--tx-lattice)",
            backgroundSize: "56px 56px",
            WebkitMaskImage: "linear-gradient(180deg, #000 0%, transparent 72%)",
            maskImage: "linear-gradient(180deg, #000 0%, transparent 72%)",
          }}
          aria-hidden="true"
        />
        <div className="max-w-4xl mx-auto px-5 py-12 sm:py-16 relative z-10">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E8CF7A]">
            <span className="w-6 h-px bg-[#D4AF37]" />
            Jelajah Interaktif 3D
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.06] mt-3">
            LokaLampung 3D Heritage World
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#F7F4EC]/85 max-w-2xl">
            Berjalan di alun-alun Sang Bumi Ruwa Jurai bersama 10 tokoh warga berbusana adat Lampung, 5 koleksi museum 3D, 2 rumah adat, 6 tugu sejarah, dan 15 gerbang kabupaten/kota.
          </p>
          {state === "intro" ? (
            <>
              <div className="mt-7 flex flex-wrap gap-3">
                <button className={`${BTN} bg-[#5A161D] px-6 py-3 text-sm`} onClick={() => setState("loading")}>
                  Mulai Jelajah
                </button>
                <button
                  className={`${BTN} px-6 py-3 text-sm`}
                  onClick={() => {
                    journey.current = true;
                    setState("loading");
                  }}
                >
                  Historical Journey
                </button>
              </div>
              <dl className="mt-10 pt-6 border-t border-[#D4AF37]/30 grid grid-cols-2 sm:grid-cols-4 gap-5 text-sm">
                <div>
                  <dt className="text-xs text-[#F7F4EC]/65">Misi Benang Emas</dt>
                  <dd className="font-serif text-2xl text-[#E8CF7A] mt-0.5">15 Gerbang</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#F7F4EC]/65">Dialog Bercabang</dt>
                  <dd className="font-serif text-2xl text-[#F7F4EC] mt-0.5">10 Tokoh</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#F7F4EC]/65">Museum Terbuka</dt>
                  <dd className="font-serif text-2xl text-[#E8CF7A] mt-0.5">5 Artefak 3D</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#F7F4EC]/65">Jalur Sejarah</dt>
                  <dd className="font-serif text-2xl text-[#F7F4EC] mt-0.5">6 Bab &amp; Kuis</dd>
                </div>
              </dl>
              <p className="mt-6 text-xs sm:text-sm text-[#F7F4EC]/75">
                Kontrol: WASD/panah bergerak · Shift lari · Spasi lompat · E atau ketuk balon untuk bercakap · Esc peta · Seret untuk memutar kamera. Di ponsel gunakan joystick.
              </p>
            </>
          ) : (
            <>
              <p className="mt-6" role="alert">
                Perangkat ini tidak dapat menampilkan 3D. Jelajahi wilayah lewat daftar berikut.
              </p>
              <ul className="mt-4 grid sm:grid-cols-2 gap-2">
                {portals.map((p) => (
                  <li key={p.id}>
                    <Link className="underline" href={p.links[0].href}>
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="tx-band-gold absolute bottom-0 inset-x-0" aria-hidden="true" />
      </div>
    );

  const nearDialog = findDialog(near);
  const MoodIcon = mood === "pagi" ? Sun : mood === "senja" ? Sunset : Moon;

  return (
    <div className="fixed inset-0 z-[80] select-none bg-[#2B0C10] overflow-hidden">
      <div ref={host} className="absolute inset-0" />
      {state === "loading" && (
        <p className="absolute inset-0 grid place-items-center text-[#F7F4EC] z-20">
          Memuat dunia 3D…
        </p>
      )}

      {/* Floating speech bubbles */}
      {state === "play" && (
        <SpeechBubbles
          entries={dialogEntries}
          activeIds={activeIdSet}
          nearId={near}
          questIds={questIds}
          hidden={open !== null || tanyaOpen}
          registerNode={registerBubbleNode}
          onSelect={(id) => openDialogForId(id)}
        />
      )}

      {/* Top HUD */}
      <div className="absolute top-3 left-3 right-3 z-20 flex justify-between items-start gap-2 pointer-events-none">
        <div className="rounded-xl bg-[#2B0C10]/92 border border-[#D4AF37]/50 text-[#F7F4EC] text-xs p-3 leading-5 max-w-[210px]">
          <div className="flex items-center justify-between gap-2">
            <b className="text-[#E8CF7A]">{xp} XP</b>
            <span className="text-[10px] text-[#F7F4EC]/75">Benang {benangCount}/15</span>
          </div>
          {/* Mini Kain Tapis Gold Thread progress strip */}
          <div className="mt-1.5 flex gap-0.5" aria-label={`Kemajuan Benang Emas ${benangCount} dari 15`}>
            {portals.map((p) => (
              <span
                key={p.id}
                className={`h-2 flex-1 rounded-[1px] ${found.includes(p.id) ? "bg-[#D4AF37]" : "bg-[#5A161D]"}`}
              />
            ))}
          </div>
          <div className="mt-1.5 text-[11px] leading-4 text-[#F7F4EC]/90">
            Koleksi {count("artefak")}/{total("artefak")} · Sejarah {done}/6
          </div>
          {done === 6 && <b className="block text-[10px] text-[#E8CF7A]">Lencana: Penjelajah Sejarah</b>}
          {found.length === total("portal") + total("artefak") && (
            <b className="block text-[10px] text-[#E8CF7A]">Lencana: Penjelajah Ruwa Jurai</b>
          )}
        </div>
        <canvas
          ref={map}
          width={120}
          height={120}
          className="rounded-full bg-[#2B0C10]/85 border border-[#D4AF37] w-24 h-24 sm:w-[120px] sm:h-[120px]"
        />
      </div>

      {/* Right Action Buttons */}
      <div className="absolute top-28 right-3 sm:top-36 z-20 flex flex-col gap-2 items-end">
        <button className={BTN} onClick={() => setOpen("misi")}>
          <ScrollText className="w-3.5 h-3.5 text-[#E8CF7A]" aria-hidden="true" />
          Misi
        </button>
        <button className={BTN} onClick={() => setOpen("peta")}>
          <MapPin className="w-3.5 h-3.5 text-[#E8CF7A]" aria-hidden="true" />
          Peta
        </button>
        <button className={BTN} onClick={() => travel(done)}>
          <Compass className="w-3.5 h-3.5 text-[#E8CF7A]" aria-hidden="true" />
          Sejarah
        </button>
        <button className={BTN} onClick={cycleMood} aria-label={`Ubah suasana waktu, saat ini ${MOOD_LABEL[mood]}`}>
          <MoodIcon className="w-3.5 h-3.5 text-[#E8CF7A]" aria-hidden="true" />
          {MOOD_LABEL[mood]}
        </button>
        <button className={BTN} aria-pressed={mute} onClick={() => setMute(!mute)}>
          {mute ? <VolumeX className="w-3.5 h-3.5" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5 text-[#E8CF7A]" aria-hidden="true" />}
          {mute ? "Mati" : "Suara"}
        </button>
        <Link className={BTN} href="/">
          Keluar
        </Link>
      </div>

      {/* Interaction Prompt */}
      {nearDialog && !open && !tanyaOpen && (
        <button
          className={`${BTN} z-20 absolute bottom-44 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#5A161D] border-[#D4AF37] px-5`}
          onClick={interact}
        >
          E · Bicara: {nearDialog.speakerName}
        </button>
      )}

      {/* Touch Controls */}
      {!open && (
        <>
          <div
            className="z-20 absolute bottom-6 left-5 w-28 h-28 rounded-full border-2 border-[#F7F4EC]/75 bg-[#2B0C10]/35 touch-none grid place-items-center text-[#F7F4EC] text-xs font-semibold"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              joy(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) joy(e);
            }}
            onPointerUp={release}
            onPointerCancel={release}
          >
            Gerak
          </div>
          <div className="z-20 absolute bottom-6 right-4 flex gap-2">
            <button
              className={`${BTN} touch-none`}
              onPointerDown={() => (input.current.run = true)}
              onPointerUp={() => (input.current.run = false)}
              onPointerCancel={() => (input.current.run = false)}
              onPointerLeave={() => (input.current.run = false)}
            >
              Lari
            </button>
            <button className={BTN} onPointerDown={() => (input.current.jump = true)}>
              Lompat
            </button>
          </div>
        </>
      )}

      {pop > 0 && (
        <p
          role="status"
          className="absolute top-1/3 inset-x-0 z-30 text-center font-serif text-4xl text-[#D4AF37] drop-shadow-lg pointer-events-none motion-safe:animate-bounce"
        >
          +{pop} XP
        </p>
      )}

      {/* Misi "Benang Emas" Drawer (in-world, never leaves /jelajah-3d) */}
      {open === "misi" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Misi Benang Emas"
          className="absolute inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:w-[400px] max-h-[78%] sm:max-h-none overflow-y-auto z-30 bg-[#F7F4EC] text-[#2B0C10] border-l-2 border-[#5A161D] p-5 select-text"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl">Misi Benang Emas</h2>
            <button className={BTN} onClick={() => setOpen(null)} aria-label="Tutup panel misi">
              <X className="w-4 h-4" aria-hidden="true" />
              Tutup
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#2B0C10]/80">
            Kunjungi 15 gerbang kabupaten/kota untuk menyulam sehelai Tapis emas di dunia ini. Semua perpindahan tetap berada di dalam Jelajahi 3D.
          </p>

          {/* Visual 15-strand Tapis canvas preview */}
          <div className="mt-3 rounded-xl bg-[#2B0C10] p-3 border border-[#D4AF37]/70">
            <div className="flex items-center justify-between text-xs text-[#E8CF7A] mb-2">
              <b>Kain Tapis Lampung</b>
              <span>{benangCount} / 15 helai</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {portals.map((p, idx) => {
                const ok = found.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      world.current?.goTo(p.id);
                      setOpen(null);
                    }}
                    title={p.name}
                    aria-label={`${p.name} ${ok ? "sudah ditemukan" : "belum ditemukan"}`}
                    className={`h-8 rounded border text-[10px] font-bold transition-colors ${
                      ok
                        ? "bg-[#D4AF37] border-[#F7F4EC] text-[#2B0C10]"
                        : "bg-[#5A161D] border-[#D4AF37]/35 text-[#F7F4EC]/80 hover:border-[#D4AF37]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <h3 className="mt-4 text-sm font-bold text-[#5A161D]">Daftar Gerbang Wilayah</h3>
          <ul className="mt-2 divide-y divide-[#5A161D]/15">
            {portals.map((p) => {
              const ok = found.includes(p.id);
              return (
                <li key={p.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <span className={ok ? "line-through text-[#2B0C10]/60" : "font-semibold"}>{p.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      world.current?.goTo(p.id);
                      setOpen(null);
                    }}
                    className="rounded-full border border-[#5A161D]/40 px-2.5 py-1 text-[11px] font-semibold text-[#5A161D] hover:bg-[#EDE3CC]"
                  >
                    {ok ? "Kunjungi lagi" : "Pergi"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Quick Travel Map Drawer */}
      {open === "peta" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Daftar lokasi dunia 3D"
          className="absolute inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:w-[400px] max-h-[75%] sm:max-h-none overflow-y-auto z-30 bg-[#F7F4EC] text-[#2B0C10] border-l-2 border-[#5A161D] p-5 select-text"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-2xl">Peta & Tokoh ({dialogEntries.length})</h2>
            <button className={BTN} onClick={() => setOpen(null)}>
              Tutup
            </button>
          </div>
          <ul className="mt-4 divide-y divide-[#5A161D]/15">
            {dialogEntries.map((d) => (
              <li key={d.id}>
                <button
                  className="w-full text-left py-2.5 text-sm hover:text-[#5A161D] flex items-center justify-between gap-2"
                  onClick={() => {
                    world.current?.goTo(d.id);
                    setOpen(null);
                  }}
                >
                  <span>
                    <b className="font-semibold">{d.speakerName}</b>
                    <span className="block text-xs text-[#2B0C10]/65">{d.speakerRole}</span>
                  </span>
                  {found.includes(d.id) && (
                    <span className="text-[10px] font-semibold rounded-full bg-[#EDE3CC] px-2 py-0.5 text-[#5A161D] shrink-0">
                      Ditemukan
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Branching Chat Dialog Box */}
      {open && open !== "peta" && open !== "misi" && (
        <DialogBox
          entry={open}
          doneChapters={done}
          quizState={quiz}
          onSetQuiz={setQuiz}
          onAnswerQuiz={answer}
          onTravelChapter={travel}
          onAskTanyaLoka={handleAskTanyaLoka}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
