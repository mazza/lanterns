import type { LocaleId } from "./locale.ts";

export type { LocaleId };

export type LevelId = "patterns" | "symmetry" | "classic" | "wrap";

export type Dictionary = {
  metaTitle: string;
  metaDescription: string;
  name: string;
  subtitle: string;
  source: string;
  language: string;
  localeShort: Record<LocaleId, string>;
  localeName: Record<LocaleId, string>;
  rule: string;
  ruleWrap: string;
  keys: string;
  levelsLabel: string;
  levelName: Record<LevelId, string>;
  levelSize: Record<LevelId, string>;
  howTitle: string;
  trainsLabel: string;
  practiceLabel: string;
  trains: Record<LevelId, string>;
  practice: Record<LevelId, string>;
  moves: string;
  par: string;
  parHelp: string;
  abovePar: string;
  undo: string;
  restart: string;
  hint: string;
  newPuzzle: string;
  mute: string;
  unmute: string;
  wins: string;
  atPar: string;
  solvedTitle: string;
  solvedBody: string;
  solvedPerfect: string;
  solvedOver: string;
  lit: string;
  dark: string;
  lanternLabel: string;
  boardLabel: string;
  hintWhere: string;
  solvedLive: string;
  skip: string;
};

export type Messages = Dictionary;
