# Lanterns

[**Play**](https://mazza.github.io/lanterns/)

A quiet logic puzzle for training parity. Tap a lantern and it flips, together with the lanterns directly above, below, left, and right. Diagonals stay as they are. Put every lantern out.

![Lanterns, English interface](docs/tela.png)

## Play

Open the [site](https://mazza.github.io/lanterns/). Pick a level. The first visit opens a short 3×3 lesson; later visits resume the saved board. Tap a lantern, or move with the arrow keys and press Enter or Space.

**Hint** marks one lantern that belongs to a shortest solution of the position you are in now. **Undo** takes back the last tap. **Restart** restores the same board. **New** deals a different solvable board of that level. The counter compares your taps with **par**, the real minimum. A win at that number is a perfect game.

The record stays in this browser (`localStorage`, keys `lanterns.session` and `lanterns.stats`). There is no account. A different device does not carry the record.

English is the fallback. Brazilian Portuguese follows when the browser asks for `pt`. The selector switches language at any time. In Portuguese the title is *Lanternas* and the tagline is *Treinando Lógica*.

## Levels

| Level | Board | What it trains |
| --- | --- | --- |
| Patterns | 3×3 | The cross a single tap makes. |
| Symmetry | 4×4 | How two taps cancel, and how symmetry hides that. |
| Classic | 5×5 | Chase the lights row by row, then repair the last row. |
| Wrap | 5×5 torus | The same chase, except each edge meets the opposite edge. |

On the classic board, work from the top row downward. If a lantern in the row you just left is still lit, tap the lantern directly below it. That tap is the only one that can put the upper lantern out without lighting the row above again. When you reach the bottom, the remaining pattern is a small parity problem: a few taps on the first row, then chase once more. The wrap level is the same idea on a torus, so a tap on the border also reaches the far side.

Order does not matter, and tapping the same lantern twice is the same as not tapping it. The puzzle is about *which* lanterns you press, not the sequence.

## Why every board can be solved

Pressing lanterns is addition modulo 2. The effect of every press is a vector, and a board is solvable when the lit pattern is a sum of those vectors. Some board sizes have a singular system: a random pattern often has no solution.

Lanterns never deals those. A new board starts dark, then applies a random set of distinct presses. The result is solvable by construction, and it is not the empty board. **Par** is the size of a shortest solution, found by Gaussian elimination over GF(2) and a search of the nullspace. The hint is one press from that shortest solution.

## Run it

Node 22.

```bash
npm ci
npm run dev
```

Serves `http://127.0.0.1:5173`.

```bash
npm run build
npm run preview
```

A local build uses `/lanterns/` unless `BASE_PATH` is set. A site at the domain root needs `BASE_PATH=/`. The published site is served from `/lanterns/`.

## Layout

- React 19 and Vite. The game runs entirely in the browser.
- `src/game/logic.ts` presses a cell and its orthogonal neighbors, deals a solvable board, and finds a shortest solution over GF(2).
- `src/game/levels.ts` is the four levels.
- `src/components/game.tsx` is the board, the controls, and the saved session.
- `src/i18n/` is typed English and Brazilian Portuguese. English is the fallback.
- Sound is Web Audio in `src/game/audio.ts`. The lantern drawing is in `src/styles.css` and `public/favicon.svg`.

### Adding a language

1. Add the id to `LOCALE_IDS` in `src/i18n/locale.ts`, and to `LOCALE_SHORT` and `LOCALE_LABEL`. Put the preferred fallback for that language first. A bare `pt` tag uses the first Portuguese entry when the browser does not name a region, and a later exact tag such as `pt-PT` still wins when it is in the list.
2. Add every string to the `Messages` type, then add `en.ts` and a new dictionary.
3. Register the dictionary in `src/i18n/index.ts`.

The header selector reads `LOCALE_IDS`, so the new language appears on its own.

## License

Original source, documentation, and original artwork in this repository are dedicated to the public domain under [CC0 1.0](LICENSE).

Dependencies and the typefaces loaded in the browser are **not** part of that dedication. They keep their own licenses. See [NOTICE.md](NOTICE.md).

## Credits

Daniel de Mazza C. Mendes. Fraunces by Undercase Type. Outfit by Rodrigo Fuenzalida.
