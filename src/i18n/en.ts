import type { Dictionary } from "./types.ts";

export const en: Dictionary = {
  metaTitle: "Lanterns — Training Logic",
  metaDescription:
    "A quiet logic puzzle. Tap a lantern to flip it and its orthogonal neighbors. Put them all out. Every board is solvable.",
  name: "Lanterns",
  subtitle: "Training Logic",
  source: "Source",
  language: "Language",
  localeShort: { en: "EN", "pt-BR": "PT" },
  localeName: { en: "English", "pt-BR": "Português" },
  rule: "Tap a lantern to flip it, plus the ones directly above, below, left, and right. Diagonals stay as they are. Put every lantern out.",
  ruleWrap: "On this board the edges meet: a border lantern also flips the one on the opposite side.",
  keys: "Arrow keys move. Enter or Space presses.",
  levelsLabel: "Levels",
  levelName: {
    patterns: "Patterns",
    symmetry: "Symmetry",
    classic: "Classic",
    wrap: "Wrap",
  },
  levelSize: {
    patterns: "3×3",
    symmetry: "4×4",
    classic: "5×5",
    wrap: "5×5",
  },
  howTitle: "What this trains",
  trainsLabel: "What it trains.",
  practiceLabel: "How to practice.",
  trains: {
    patterns:
      "The cross. One press flips that lantern and the orthogonal neighbors — never the diagonals. You are learning to see that footprint, including the smaller cross on an edge or corner.",
    symmetry:
      "Cancellation and symmetry. Presses commute: order never matters, and pressing the same lantern twice is the same as not pressing it. Some pictures are mirrors of themselves.",
    classic:
      "Chasing lights down the board, then reading the last row. This is the traditional size: the system is singular, so a random picture often has no solution at all. Every deal here was built by real presses, so one always exists. The par is the shortest set, which can be shorter than the first chase you find.",
    wrap:
      "The same parity reasoning on a torus. Left meets right, top meets bottom. A chase that ignores the wrap will lie to you.",
  },
  practice: {
    patterns:
      "Press one lantern and name every cell that changed. Plan a set, not a sequence. If a trial makes a mess, press those same lanterns again — that cancels the trial.",
    symmetry:
      "When the picture is symmetric, try a symmetric set. Watch pairs that undo each other: two presses on one lantern drop out of the plan. The par is the size of a smallest set, not the number of experiments you tried.",
    classic:
      "Chase downward. For every lit lantern, press the lantern directly under it, row by row, until only the bottom row can still be lit. That bottom pattern is a code for which lanterns in the first row to press before you chase again. Set those, chase from the top once more, and the board goes dark. Several first-row codes can be equivalent; the hint marks one lantern from a shortest set for the position you are in now.",
    wrap:
      "You can still chase, but a press on the last row also flips the first, and a side press flips the far side. Don’t trust an open-board script. Ask for a hint when you want one lantern that belongs to a shortest solution of the current position — it updates after every press.",
  },
  moves: "Presses",
  par: "Par",
  parHelp: "Par is the real minimum number of presses from the start of this deal.",
  abovePar: "Above par — still solvable, no longer perfect.",
  undo: "Undo",
  restart: "Restart",
  hint: "Hint",
  newPuzzle: "New",
  mute: "Mute sound",
  unmute: "Turn sound on",
  wins: "Wins",
  atPar: "At par",
  solvedTitle: "All out",
  solvedBody: "{moves} presses · par {par}",
  solvedPerfect: "Perfect — you matched the par.",
  solvedOver: "Solved above par. Restart if you want the short set.",
  lit: "lit",
  dark: "dark",
  lanternLabel: "Row {row}, column {col}, {state}",
  boardLabel: "Lantern board",
  hintWhere: "Hint: row {row}, column {col}. That lantern is in a shortest solution.",
  solvedLive: "All out. {moves} presses. Par {par}.",
  skip: "Skip to the lanterns",
};
