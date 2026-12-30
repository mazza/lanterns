import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { detectLocale, formatMessage, LOCALE_IDS, messagesFor, type LocaleId } from "@/i18n";
import { LEVELS, LEVEL_IDS, type LevelId } from "@/game/levels";
import { generateSolvable, isClear, press, solveMin, tutorialBoard } from "@/game/logic";
import {
  loadSession,
  loadStats,
  readLocale,
  readMuted,
  saveSession,
  saveStats,
  subscribeLocale,
  subscribeMuted,
  writeLocale,
  writeMuted,
  type GameState,
  type Stats,
} from "@/game/storage";
import { playHint, playPress, playWin, resumeAudioIfNeeded, setAudioMuted, unlockAudio } from "@/game/audio";

function localeSnapshot(): LocaleId {
  return readLocale() ?? detectLocale(navigator.languages?.length ? navigator.languages : [navigator.language]);
}

function useLocale(): LocaleId {
  return useSyncExternalStore(subscribeLocale, localeSnapshot, () => "en" as LocaleId);
}

function useMuted(): boolean {
  return useSyncExternalStore(subscribeMuted, readMuted, () => false);
}

function makeState(level: LevelId, board: number[], par: number): GameState {
  const cfg = LEVELS[level];
  return {
    level,
    size: cfg.size,
    wrap: cfg.wrap,
    initial: board.slice(),
    board: board.slice(),
    history: [],
    par,
    winCounted: false,
    perfectCounted: false,
  };
}

function freshDeal(level: LevelId): GameState {
  const cfg = LEVELS[level];
  const deal = generateSolvable(cfg.size, cfg.wrap, cfg.kMin, cfg.kMax);
  return makeState(level, deal.board, deal.par);
}

function tutorialState(): GameState {
  const deal = tutorialBoard();
  return makeState("patterns", deal.board, deal.par);
}

function LanternGlyph() {
  return (
    <svg viewBox="0 0 64 76" className="lantern-svg" aria-hidden="true">
      <path className="metal" d="M29 2h6v9h-6z" />
      <path className="metal" d="M18 11h28l-4 8H22z" />
      <rect className="cage" x="14" y="20" width="36" height="40" rx="5" />
      <path className="flame" d="M32 26 46 40 32 54 18 40Z" />
      <path className="metal" d="M18 60h28l4 10H14z" />
    </svg>
  );
}

export function LanternGame() {
  const locale = useLocale();
  const muted = useMuted();
  const t = messagesFor(locale);
  const [state, setState] = useState<GameState>(() => loadSession() ?? tutorialState());
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [live, setLive] = useState("");
  const stateRef = useRef(state);
  stateRef.current = state;
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    saveSession(state);
  }, [state]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  useEffect(() => {
    document.title = t.metaTitle;
    document.documentElement.lang = locale;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.metaDescription);
  }, [locale, t.metaTitle, t.metaDescription]);

  useEffect(() => {
    setAudioMuted(muted);
  }, [muted]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") resumeAudioIfNeeded();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const clicks = state.history.length;
  const solved = isClear(state.board);
  const perfect = solved && clicks === state.par && clicks > 0;

  function commit(next: GameState, prev: GameState) {
    stateRef.current = next;
    setState(next);
    const becameClear = !isClear(prev.board) && isClear(next.board);
    if (!becameClear) return;
    playWin();
    setLive(formatMessage(t.solvedLive, { moves: next.history.length, par: next.par }));
    const countWin = !prev.winCounted;
    const countPerfect = next.history.length === next.par && !prev.perfectCounted;
    if (!countWin && !countPerfect) return;
    const updated: Stats = {
      version: 1,
      wins: statsRef.current.wins + (countWin ? 1 : 0),
      perfect: statsRef.current.perfect + (countPerfect ? 1 : 0),
    };
    statsRef.current = updated;
    setStats(updated);
  }

  function onLantern(index: number) {
    unlockAudio();
    const prev = stateRef.current;
    if (isClear(prev.board)) return;
    setHintIndex(null);
    setFocusIndex(index);
    const board = press(prev.board, index, prev.size, prev.wrap);
    const history = [...prev.history, index];
    const clear = isClear(board);
    playPress(prev.board[index] === 0);
    commit(
      {
        ...prev,
        board,
        history,
        winCounted: prev.winCounted || clear,
        perfectCounted: prev.perfectCounted || (clear && history.length === prev.par),
      },
      prev,
    );
  }

  function onUndo() {
    unlockAudio();
    const prev = stateRef.current;
    if (prev.history.length === 0) return;
    setHintIndex(null);
    const last = prev.history[prev.history.length - 1];
    playPress(prev.board[last] === 0);
    const next: GameState = {
      ...prev,
      history: prev.history.slice(0, -1),
      board: press(prev.board, last, prev.size, prev.wrap),
    };
    stateRef.current = next;
    setState(next);
  }

  function onRestart() {
    unlockAudio();
    const prev = stateRef.current;
    if (prev.history.length === 0) return;
    setHintIndex(null);
    setFocusIndex(0);
    const next: GameState = { ...prev, board: prev.initial.slice(), history: [] };
    stateRef.current = next;
    setState(next);
  }

  function onNew(level: LevelId = stateRef.current.level) {
    unlockAudio();
    setHintIndex(null);
    setFocusIndex(0);
    setLive("");
    const next = freshDeal(level);
    stateRef.current = next;
    setState(next);
  }

  function onHint() {
    unlockAudio();
    const sol = solveMin(state.board, state.size, state.wrap);
    if (!sol || sol.presses.length === 0) return;
    let next = sol.presses[0];
    if (hintIndex != null) {
      const at = sol.presses.indexOf(hintIndex);
      if (at >= 0) next = sol.presses[(at + 1) % sol.presses.length];
    }
    setHintIndex(next);
    setLive(
      formatMessage(t.hintWhere, {
        row: Math.floor(next / state.size) + 1,
        col: (next % state.size) + 1,
      }),
    );
    playHint();
    buttons.current[next]?.focus();
    setFocusIndex(next);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const row = Math.floor(index / state.size);
    const col = index % state.size;
    let nr = row;
    let nc = col;
    if (event.key === "ArrowUp") nr = row - 1;
    else if (event.key === "ArrowDown") nr = row + 1;
    else if (event.key === "ArrowLeft") nc = col - 1;
    else if (event.key === "ArrowRight") nc = col + 1;
    else return;
    event.preventDefault();
    if (nr < 0 || nc < 0 || nr >= state.size || nc >= state.size) return;
    const next = nr * state.size + nc;
    setFocusIndex(next);
    buttons.current[next]?.focus();
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-3 pt-4 pb-20 md:px-8 md:pt-8">
      <a className="skip-link" href="#board">
        {t.skip}
      </a>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0 border-l-2 border-amber pl-3">
          <h1 className="font-display text-3xl leading-none text-balance text-fg">{t.name}</h1>
          <p className="mt-1 text-sm tracking-wide text-muted">{t.subtitle}</p>
          <p className="mt-2 text-xs">
            <a
              className="text-muted underline decoration-line underline-offset-2 hover:text-amber"
              href="https://github.com/mazza/lanterns"
            >
              {t.source}
            </a>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div role="group" aria-label={t.language} className="flex rounded-full border border-line p-0.5">
            {LOCALE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={locale === id}
                aria-label={t.localeName[id]}
                className={
                  locale === id
                    ? "min-h-11 rounded-full bg-amber px-3 text-sm font-medium text-ink"
                    : "min-h-11 rounded-full px-3 text-sm text-muted"
                }
                onClick={() => {
                  unlockAudio();
                  writeLocale(id);
                }}
              >
                {t.localeShort[id]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg"
            aria-pressed={muted}
            aria-label={muted ? t.unmute : t.mute}
            onClick={() => {
              unlockAudio();
              writeMuted(!muted);
            }}
          >
            {muted ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </header>

      <p className="mt-4 max-w-xl text-sm leading-relaxed text-pretty text-muted">{t.rule}</p>
      {state.wrap ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-pretty text-fg">{t.ruleWrap}</p> : null}

      <div role="group" aria-label={t.levelsLabel} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LEVEL_IDS.map((id) => {
          const active = state.level === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              className={
                active
                  ? "min-h-11 rounded-xl border border-amber bg-surface-2 px-2 py-2 text-left"
                  : "min-h-11 rounded-xl border border-line bg-surface px-2 py-2 text-left"
              }
              onClick={() => {
                if (id !== state.level) onNew(id);
              }}
            >
              <span className={active ? "block text-sm font-medium text-fg" : "block text-sm text-muted"}>
                {t.levelName[id]}
              </span>
              <span className="block text-xs text-faint tabular-nums">{t.levelSize[id]}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-4 md:grid md:grid-cols-[minmax(0,1fr)_17.5rem] md:items-start">
        <section className="min-w-0" aria-labelledby="board-caption">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 id="board-caption" className="font-display text-xl text-fg">
              {t.levelName[state.level]}
              <span className="ml-2 text-sm text-faint">{t.levelSize[state.level]}</span>
            </h2>
            <p className="text-sm text-faint tabular-nums" title={t.parHelp}>
              <span className="text-muted">{t.moves}</span>{" "}
              <span className={clicks > state.par ? "text-amber" : "text-fg"}>{clicks}</span>
              <span className="px-1 text-faint">·</span>
              <span className="text-muted">{t.par}</span> <span className="text-fg">{state.par}</span>
            </p>
          </div>

          <div className="plate">
            <div
              id="board"
              role="group"
              aria-label={t.boardLabel}
              className="board-grid"
              style={{ "--cols": state.size } as CSSProperties}
            >
              {state.board.map((lit, index) => {
                const label = formatMessage(t.lanternLabel, {
                  row: Math.floor(index / state.size) + 1,
                  col: (index % state.size) + 1,
                  state: lit ? t.lit : t.dark,
                });
                return (
                  <button
                    key={index}
                    type="button"
                    ref={(node) => {
                      buttons.current[index] = node;
                    }}
                    className="lantern"
                    data-lit={lit === 1 ? "true" : "false"}
                    data-hint={hintIndex === index ? "true" : "false"}
                    aria-pressed={lit === 1}
                    aria-label={label}
                    tabIndex={focusIndex === index ? 0 : -1}
                    onClick={() => onLantern(index)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                  >
                    <LanternGlyph />
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-2 text-xs text-faint">{t.keys}</p>

          {solved && clicks > 0 ? (
            <div className="mt-3 rounded-2xl border border-line bg-surface px-4 py-3 text-center">
              <p className="font-display text-2xl text-amber-2">{t.solvedTitle}</p>
              <p className="mt-1 text-sm text-muted tabular-nums">
                {formatMessage(t.solvedBody, { moves: clicks, par: state.par })}
              </p>
              <p className="mt-1 text-sm text-fg">{perfect ? t.solvedPerfect : t.solvedOver}</p>
            </div>
          ) : clicks > state.par ? (
            <p className="mt-3 text-sm text-amber">{t.abovePar}</p>
          ) : null}
        </section>

        <aside className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="tool-btn" onClick={onUndo} disabled={clicks === 0}>
              {t.undo}
            </button>
            <button type="button" className="tool-btn" onClick={onRestart} disabled={clicks === 0 && !solved}>
              {t.restart}
            </button>
            <button type="button" className="tool-btn" onClick={onHint} disabled={solved}>
              {t.hint}
            </button>
            <button type="button" className="tool-btn tool-btn-accent" onClick={() => onNew()}>
              {t.newPuzzle}
            </button>
          </div>

          <details className="group rounded-2xl border border-line bg-surface px-3 py-2">
            <summary className="cursor-pointer py-1 text-sm text-fg">
              {t.howTitle}
            </summary>
            <div className="flex flex-col gap-3 pt-2 pb-1 text-sm leading-relaxed text-pretty text-muted">
              <p>
                <span className="text-fg">{t.trainsLabel} </span>
                {t.trains[state.level]}
              </p>
              <p>
                <span className="text-fg">{t.practiceLabel} </span>
                {t.practice[state.level]}
              </p>
            </div>
          </details>

          <p className="text-sm text-muted tabular-nums">
            {t.wins} <span className="text-fg">{stats.wins}</span>
            <span className="px-2 text-faint">·</span>
            {t.atPar} <span className="text-fg">{stats.perfect}</span>
          </p>
        </aside>
      </div>

      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </main>
  );
}
