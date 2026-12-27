# enesoglu-ui

Read [CONTRIBUTING.md](CONTRIBUTING.md) before adding or changing a part: it has the four files, the shared helpers, the brand rules and the definition of done.

- `tokens.css`, `native/`, `registry.json` and `src/brand/address-logo-data.ts` are generated. Change `tokens/tokens.json`, `registry/*.json` or the logo files, then run `npm run tokens:build`, `registry:assemble` or `logo:build`.
- One part while you work: `npx vitest run tests/<name>.test.tsx` and `npx playwright test -g "<group>/<name>"`.
- Everything: `npm run check`.
