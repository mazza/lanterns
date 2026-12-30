import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS, LEVEL_IDS } from "./levels.ts";
import {
  affected,
  applyPresses,
  emptyBoard,
  generateSolvable,
  isClear,
  press,
  solveMin,
  tutorialBoard,
} from "./logic.ts";

function bruteMin(board: readonly number[], size: number, wrap: boolean): number | null {
  const n = size * size;
  const limit = 1 << n;
  const state = board.slice();
  let on = 0;
  for (let i = 0; i < state.length; i++) on += state[i];
  const pressed = new Uint8Array(n);
  let weight = 0;
  let best: number | null = on === 0 ? 0 : null;
  for (let step = 1; step < limit; step++) {
    let bit = 0;
    let x = step;
    while (x % 2 === 0) {
      x = Math.floor(x / 2);
      bit++;
    }
    const cells = affected(size, wrap, bit);
    for (let k = 0; k < cells.length; k++) {
      state[cells[k]] ^= 1;
      on += state[cells[k]] === 1 ? 1 : -1;
    }
    if (pressed[bit]) {
      pressed[bit] = 0;
      weight--;
    } else {
      pressed[bit] = 1;
      weight++;
    }
    if (on === 0 && (best === null || weight < best)) best = weight;
  }
  return best;
}

test("corner press on 3×3 touches three cells; wrap touches five", () => {
  assert.deepEqual(affected(3, false, 0).sort((a, b) => a - b), [0, 1, 3]);
  assert.deepEqual(affected(3, true, 0).sort((a, b) => a - b), [0, 1, 2, 3, 6]);
});

test("press is an involution and presses commute", () => {
  let board = emptyBoard(4);
  board = press(board, 0, 4, false);
  board = press(board, 6, 4, false);
  const back = press(press(board, 6, 4, false), 0, 4, false);
  assert.ok(isClear(back));
  const ab = applyPresses(emptyBoard(4), [1, 8, 15], 4, false);
  const ba = applyPresses(emptyBoard(4), [15, 1, 8], 4, false);
  assert.deepEqual(ab, ba);
});

test("tutorial is solvable and not already dark", () => {
  const tutorial = tutorialBoard();
  assert.equal(tutorial.board.length, 9);
  assert.ok(!isClear(tutorial.board));
  assert.ok(tutorial.par >= 1);
  const sol = solveMin(tutorial.board, 3, false);
  assert.equal(sol?.count, tutorial.par);
});

test("solver matches exhaustive search on 3×3 and 4×4", () => {
  let rng = 7;
  const next = () => {
    rng = (rng * 1103515245 + 12345) % 2147483648;
    return rng / 2147483648;
  };
  for (const size of [3, 4]) {
    for (const wrap of [false, true]) {
      for (let trial = 0; trial < (size === 3 ? 40 : 12); trial++) {
        const board = Array.from({ length: size * size }, () => (next() < 0.5 ? 1 : 0));
        const exact = bruteMin(board, size, wrap);
        const sol = solveMin(board, size, wrap);
        if (exact === null) assert.equal(sol, null);
        else {
          assert.ok(sol);
          assert.equal(sol.count, exact);
          assert.ok(isClear(applyPresses(board, sol.presses, size, wrap)));
        }
      }
    }
  }
});

test("generated deals are solvable at the stated par, which is minimal on small boards", () => {
  let rng = 99;
  const next = () => {
    rng = (rng * 1664525 + 1013904223) % 4294967296;
    return rng / 4294967296;
  };
  for (const id of LEVEL_IDS) {
    const level = LEVELS[id];
    for (let i = 0; i < 8; i++) {
      const deal = generateSolvable(level.size, level.wrap, level.kMin, level.kMax, next);
      assert.ok(!isClear(deal.board));
      const sol = solveMin(deal.board, level.size, level.wrap);
      assert.ok(sol);
      assert.equal(sol.count, deal.par);
      assert.ok(sol.count >= 2);
      assert.ok(isClear(applyPresses(deal.board, sol.presses, level.size, level.wrap)));
      if (level.size <= 4) {
        assert.equal(bruteMin(deal.board, level.size, level.wrap), deal.par);
      }
    }
  }
});

test("a known singular-size chase still reports a true minimum", () => {
  const deal = generateSolvable(5, false, 6, 6, () => 0.42);
  const sol = solveMin(deal.board, 5, false);
  assert.ok(sol);
  assert.equal(sol.count, deal.par);
  assert.ok(sol.count <= 6);
});
