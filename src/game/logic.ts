/**
 * Lantern toggle puzzles over GF(2).
 * A press flips a cell and its orthogonal neighbors. Order does not matter
 * and pressing twice cancels, so a solution is a subset of cells.
 * Boards are row-major 0 = dark, 1 = lit.
 */

export type Solution = {
  /** Cell indexes of one minimum-weight solution, ascending. */
  presses: number[];
  count: number;
};

export function cellCount(size: number): number {
  return size * size;
}

export function emptyBoard(size: number): number[] {
  return Array.from({ length: cellCount(size) }, () => 0);
}

export function isClear(board: readonly number[]): boolean {
  for (let i = 0; i < board.length; i++) if (board[i] !== 0) return false;
  return true;
}

/** Cells flipped by pressing (r, c). Duplicates on a tiny torus are collapsed. */
export function affected(size: number, wrap: boolean, index: number): number[] {
  const r = Math.floor(index / size);
  const c = index % size;
  const seen = new Set<number>();
  const add = (rr: number, cc: number) => {
    if (wrap) {
      rr = ((rr % size) + size) % size;
      cc = ((cc % size) + size) % size;
    } else if (rr < 0 || cc < 0 || rr >= size || cc >= size) {
      return;
    }
    seen.add(rr * size + cc);
  };
  add(r, c);
  add(r - 1, c);
  add(r + 1, c);
  add(r, c - 1);
  add(r, c + 1);
  return [...seen];
}

export function press(board: readonly number[], index: number, size: number, wrap: boolean): number[] {
  const next = board.slice();
  const cells = affected(size, wrap, index);
  for (let i = 0; i < cells.length; i++) next[cells[i]] ^= 1;
  return next;
}

export function applyPresses(
  board: readonly number[],
  presses: readonly number[],
  size: number,
  wrap: boolean,
): number[] {
  let next = board.slice();
  for (let i = 0; i < presses.length; i++) next = press(next, presses[i], size, wrap);
  return next;
}

function bitIndex(single: bigint): number {
  let i = 0;
  let v = single;
  while (v > 1n) {
    v >>= 1n;
    i++;
  }
  return i;
}

/**
 * Minimum number of presses that extinguish `board`, or null if unsolvable.
 * Gauss-Jordan over GF(2) with bitmasks, then exhaustive search of the
 * (small) nullspace so the weight is the true minimum — not just any solution.
 */
export function solveMin(board: readonly number[], size: number, wrap: boolean): Solution | null {
  const n = cellCount(size);
  if (board.length !== n) throw new Error("board size mismatch");

  const rows: bigint[] = Array.from({ length: n }, () => 0n);
  const rhs: number[] = board.slice();
  for (let col = 0; col < n; col++) {
    const cells = affected(size, wrap, col);
    const bit = 1n << BigInt(col);
    for (let k = 0; k < cells.length; k++) rows[cells[k]] |= bit;
  }

  const pivotCol: number[] = [];
  let rank = 0;
  for (let col = 0; col < n && rank < n; col++) {
    const colBit = 1n << BigInt(col);
    let sel = -1;
    for (let row = rank; row < n; row++) {
      if ((rows[row] & colBit) !== 0n) {
        sel = row;
        break;
      }
    }
    if (sel < 0) continue;
    if (sel !== rank) {
      const tmp = rows[rank];
      rows[rank] = rows[sel];
      rows[sel] = tmp;
      const tb = rhs[rank];
      rhs[rank] = rhs[sel];
      rhs[sel] = tb;
    }
    for (let row = 0; row < n; row++) {
      if (row !== rank && (rows[row] & colBit) !== 0n) {
        rows[row] ^= rows[rank];
        rhs[row] ^= rhs[rank];
      }
    }
    pivotCol.push(col);
    rank++;
  }

  for (let row = rank; row < n; row++) {
    if (rhs[row] !== 0) return null;
  }

  const pivoted = new Set(pivotCol);
  const free: number[] = [];
  for (let col = 0; col < n; col++) if (!pivoted.has(col)) free.push(col);

  if (free.length > 20) {
    throw new Error(`nullspace too large to enumerate (${free.length})`);
  }

  const pivotBits = pivotCol.map((col) => 1n << BigInt(col));
  let bestWeight = Number.POSITIVE_INFINITY;
  let bestMask = 0n;
  const total = 1 << free.length;

  for (let mask = 0; mask < total; mask++) {
    const x = new Uint8Array(n);
    for (let i = 0; i < free.length; i++) {
      if ((mask & (1 << i)) !== 0) x[free[i]] = 1;
    }
    for (let row = 0; row < rank; row++) {
      let val = rhs[row];
      let bits = rows[row] ^ pivotBits[row];
      while (bits !== 0n) {
        const lowest = bits & -bits;
        val ^= x[bitIndex(lowest)];
        bits ^= lowest;
      }
      x[pivotCol[row]] = val;
    }
    let weight = 0;
    let pressMask = 0n;
    for (let i = 0; i < n; i++) {
      if (x[i]) {
        weight++;
        pressMask |= 1n << BigInt(i);
      }
    }
    if (weight < bestWeight || (weight === bestWeight && pressMask < bestMask)) {
      bestWeight = weight;
      bestMask = pressMask;
    }
  }

  const presses: number[] = [];
  let scan = bestMask;
  while (scan !== 0n) {
    const lowest = scan & -scan;
    presses.push(bitIndex(lowest));
    scan ^= lowest;
  }

  const check = applyPresses(board, presses, size, wrap);
  if (!isClear(check)) throw new Error("solver produced a press set that does not clear the board");

  return { presses, count: presses.length };
}

function sampleDistinct(total: number, k: number, rng: () => number): number[] {
  const all = Array.from({ length: total }, (_, i) => i);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const swap = all[i];
    all[i] = all[j];
    all[j] = swap;
  }
  return all.slice(0, k);
}

export type Generated = {
  board: number[];
  par: number;
};

/**
 * Every puzzle is produced by pressing K distinct lanterns on a dark board,
 * so a solution exists. All-dark and one-press results are rejected.
 */
export function generateSolvable(
  size: number,
  wrap: boolean,
  kMin: number,
  kMax: number,
  rng: () => number = Math.random,
): Generated {
  const n = cellCount(size);
  const lo = Math.max(2, Math.min(kMin, n));
  const hi = Math.max(lo, Math.min(kMax, n));

  for (let attempt = 0; attempt < 80; attempt++) {
    const k = lo + Math.floor(rng() * (hi - lo + 1));
    const chosen = sampleDistinct(n, k, rng);
    let board = emptyBoard(size);
    for (let i = 0; i < chosen.length; i++) board = press(board, chosen[i], size, wrap);
    if (isClear(board)) continue;
    const sol = solveMin(board, size, wrap);
    if (!sol || sol.count < 2) continue;
    return { board, par: sol.count };
  }

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let board = press(emptyBoard(size), i, size, wrap);
      board = press(board, j, size, wrap);
      if (isClear(board)) continue;
      const sol = solveMin(board, size, wrap);
      if (sol && sol.count >= 2) return { board, par: sol.count };
    }
  }

  const board = press(emptyBoard(size), 0, size, wrap);
  const sol = solveMin(board, size, wrap);
  if (!sol) throw new Error("single press was unsolvable");
  return { board, par: sol.count };
}

/** Deterministic teaching position: corner + center on 3×3. */
export function tutorialBoard(): Generated {
  const size = 3;
  const wrap = false;
  let board = emptyBoard(size);
  board = press(board, 0, size, wrap);
  board = press(board, 4, size, wrap);
  const sol = solveMin(board, size, wrap);
  if (!sol || sol.count < 1 || isClear(board)) throw new Error("tutorial board invalid");
  return { board, par: sol.count };
}
