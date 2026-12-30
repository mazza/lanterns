# Contributing

Lanterns is a small client-side puzzle. Issues and pull requests are welcome.

## Before opening a pull request

```bash
npm test
npm run typecheck
```

Keep the game playable with no server and no account. Boards must stay solvable: generate them by pressing a dark board, and do not deal a random pattern. Par is the length of a shortest solution, not the length of one particular solution.

Do not add the name of any commercial lights puzzle to the interface, the title, the page description, or the documentation.

New copy goes in both `src/i18n/en.ts` and `src/i18n/pt-BR.ts`, and the id is registered in `src/i18n/locale.ts` and `src/i18n/index.ts`. English is the fallback.

## License of contributions

By contributing, you agree that your contribution to the original work of this repository is dedicated to the public domain under CC0 1.0, the same dedication as [LICENSE](LICENSE). Do not add code you cannot dedicate, and do not vendor a dependency under a different license without listing it in [NOTICE.md](NOTICE.md).
