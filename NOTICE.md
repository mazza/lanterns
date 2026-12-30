# Third-party notices

The original Lanterns source, documentation, and original artwork in this repository are dedicated to the public domain under CC0 1.0. See [LICENSE](LICENSE).

That dedication does **not** cover the components below. They remain under their own licenses. None of them is relicensed as CC0 by being used here.

## npm dependencies

Installed from the registry. Not vendored in this repository.

| Package | License |
| --- | --- |
| react, react-dom | MIT |
| @types/react, @types/react-dom, @types/node | MIT |
| vite, @vitejs/plugin-react | MIT |
| tailwindcss, @tailwindcss/vite | MIT |
| typescript | Apache-2.0 |
| lucide-react | ISC |

Their exact texts ship inside `node_modules` after `npm install` (`LICENSE` or `LICENSE.md` in each package). `npm ci` in CI uses the committed `package-lock.json`.

## Typefaces

The page requests **Fraunces** (Undercase Type) and **Outfit** (Rodrigo Fuenzalida) from Google Fonts. Both are released under the [SIL Open Font License 1.1](https://openfontlicense.org/). The font files are not in this repository, are not dedicated under CC0, and are not modified here. If the request fails, the page falls back to system serif and sans-serif faces.

## What this project does not include

No commercial puzzle name, rules text, board art, or sound is copied. The lantern mark in `public/favicon.svg` and the lantern drawn in the interface are original.
