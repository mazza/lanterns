import { migrateLocale, type LocaleId } from "../i18n/locale.ts";
import { isLevelId, LEVELS, type LevelId } from "./levels.ts";
import { press, solveMin } from "./logic.ts";

const LOCALE_KEY = "lanterns.locale";
const MUTE_KEY = "lanterns.muted";
const STATS_KEY = "lanterns.stats";
const SESSION_KEY = "lanterns.session";
const LOCALE_EVENT = "lanterns-locale";
const MUTE_EVENT = "lanterns-muted";

export type Stats = {
  version: 1;
  wins: number;
  perfect: number;
};

export type GameState = {
  level: LevelId;
  size: number;
  wrap: boolean;
  initial: number[];
  board: number[];
  history: number[];
  par: number;
  winCounted: boolean;
  perfectCounted: boolean;
};

export const EMPTY_STATS: Stats = { version: 1, wins: 0, perfect: 0 };

function canStore(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readLocale(): LocaleId | null {
  if (!canStore()) return null;
  try {
    const raw = localStorage.getItem(LOCALE_KEY);
    return migrateLocale(raw);
  } catch {
    return null;
  }
}

export function writeLocale(locale: LocaleId): void {
  if (!canStore()) return;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
    window.dispatchEvent(new Event(LOCALE_EVENT));
  } catch {
    /* private mode / quota */
  }
}

export function subscribeLocale(cb: () => void): () => void {
  window.addEventListener(LOCALE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(LOCALE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function readMuted(): boolean {
  if (!canStore()) return false;
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeMuted(muted: boolean): void {
  if (!canStore()) return;
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    window.dispatchEvent(new Event(MUTE_EVENT));
  } catch {
    /* ignore */
  }
}

export function subscribeMuted(cb: () => void): () => void {
  window.addEventListener(MUTE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(MUTE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function loadStats(): Stats {
  if (!canStore()) return EMPTY_STATS;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return EMPTY_STATS;
    const parsed = JSON.parse(raw) as Partial<Stats>;
    const wins = Number(parsed.wins);
    const perfect = Number(parsed.perfect);
    return {
      version: 1,
      wins: Number.isFinite(wins) && wins >= 0 ? Math.floor(wins) : 0,
      perfect: Number.isFinite(perfect) && perfect >= 0 ? Math.floor(perfect) : 0,
    };
  } catch {
    return EMPTY_STATS;
  }
}

export function saveStats(stats: Stats): void {
  if (!canStore()) return;
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify({ ...stats, version: 1 }));
  } catch {
    /* ignore */
  }
}

function bitBoard(value: unknown, n: number): number[] | null {
  if (!Array.isArray(value) || value.length !== n) return null;
  const out: number[] = [];
  for (let i = 0; i < value.length; i++) {
    if (value[i] !== 0 && value[i] !== 1) return null;
    out.push(value[i]);
  }
  return out;
}

export function loadSession(): GameState | null {
  if (!canStore()) return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (data.version !== 1 || !isLevelId(data.level)) return null;
    const cfg = LEVELS[data.level];
    const n = cfg.size * cfg.size;
    const initial = bitBoard(data.initial, n);
    if (!initial) return null;
    if (!Array.isArray(data.history)) return null;
    const history: number[] = [];
    for (const step of data.history) {
      if (typeof step !== "number" || !Number.isInteger(step) || step < 0 || step >= n) return null;
      history.push(step);
    }
    const sol = solveMin(initial, cfg.size, cfg.wrap);
    if (!sol) return null;
    let board = initial.slice();
    for (let i = 0; i < history.length; i++) board = press(board, history[i], cfg.size, cfg.wrap);
    return {
      level: data.level,
      size: cfg.size,
      wrap: cfg.wrap,
      initial,
      board,
      history,
      par: sol.count,
      winCounted: data.winCounted === true,
      perfectCounted: data.perfectCounted === true,
    };
  } catch {
    return null;
  }
}

export function saveSession(state: GameState): void {
  if (!canStore()) return;
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        version: 1,
        level: state.level,
        initial: state.initial,
        history: state.history,
        winCounted: state.winCounted,
        perfectCounted: state.perfectCounted,
      }),
    );
  } catch {
    /* ignore */
  }
}
