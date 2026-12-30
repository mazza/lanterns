export const LEVEL_IDS = ["patterns", "symmetry", "classic", "wrap"] as const;

export type LevelId = (typeof LEVEL_IDS)[number];

export type LevelConfig = {
  id: LevelId;
  size: number;
  wrap: boolean;
  /** Inclusive range of distinct presses used to build a solvable board. */
  kMin: number;
  kMax: number;
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  patterns: { id: "patterns", size: 3, wrap: false, kMin: 2, kMax: 4 },
  symmetry: { id: "symmetry", size: 4, wrap: false, kMin: 3, kMax: 7 },
  classic: { id: "classic", size: 5, wrap: false, kMin: 4, kMax: 10 },
  wrap: { id: "wrap", size: 5, wrap: true, kMin: 4, kMax: 10 },
};

export function isLevelId(value: unknown): value is LevelId {
  return typeof value === "string" && (LEVEL_IDS as readonly string[]).includes(value);
}
