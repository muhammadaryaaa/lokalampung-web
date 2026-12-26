"use client";

export interface LocalProgressState {
  xp: number;
  favorites: string[];
  history: string[];
  completedSteps: number[];
  practicedLetters: string[];
  completedPathSlugs: string[];
  gamesWon: {
    kuis: boolean;
    tebak: boolean;
    susun: boolean;
    pasang: boolean;
    puzzle: boolean;
    wilayah: boolean;
  };
}

const STORAGE_KEY = "lokalampung_v2_progress";
export const PROGRESS_EVENT = "lokalampung-progress-updated";

const DEFAULT_STATE: LocalProgressState = {
  xp: 0,
  favorites: [],
  history: [],
  completedSteps: [],
  practicedLetters: [],
  completedPathSlugs: [],
  gamesWon: {
    kuis: false,
    tebak: false,
    susun: false,
    pasang: false,
    puzzle: false,
    wilayah: false,
  },
};

export function loadProgress(): LocalProgressState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      gamesWon: { ...DEFAULT_STATE.gamesWon, ...(parsed.gamesWon || {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveProgress(next: LocalProgressState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors
  }
}

export function addXp(amount: number): LocalProgressState {
  const cur = loadProgress();
  const next = { ...cur, xp: cur.xp + amount };
  saveProgress(next);
  return next;
}

export function toggleFavoriteSlug(slug: string): { state: LocalProgressState; added: boolean } {
  const cur = loadProgress();
  const exists = cur.favorites.includes(slug);
  const favorites = exists ? cur.favorites.filter((s) => s !== slug) : [...cur.favorites, slug];
  const next = { ...cur, favorites };
  saveProgress(next);
  return { state: next, added: !exists };
}

export function markGameWon(gameKey: keyof LocalProgressState["gamesWon"], bonusXp = 30): LocalProgressState {
  const cur = loadProgress();
  const alreadyWon = cur.gamesWon[gameKey];
  const next: LocalProgressState = {
    ...cur,
    xp: cur.xp + (alreadyWon ? 10 : bonusXp),
    gamesWon: { ...cur.gamesWon, [gameKey]: true },
  };
  saveProgress(next);
  return next;
}

export function resetAllProgress(): LocalProgressState {
  saveProgress(DEFAULT_STATE);
  return DEFAULT_STATE;
}

export function recordHistorySlug(slug: string): LocalProgressState {
  const cur = loadProgress();
  const history = [slug, ...cur.history.filter((s) => s !== slug)].slice(0, 12);
  const next = { ...cur, history };
  saveProgress(next);
  return next;
}
