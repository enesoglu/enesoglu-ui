# enesoglu-ui

Shared design tokens, brand parts and controls for the enesoglu apps. The shadcn registry copies the source into each app.

## Run the showcase

```sh
npm ci
npm run dev
```

Every part has a page with its states, code, props and keys. The bar at the top changes the app colour, the width and the theme. `npm run build` writes the same showcase to `dist`, which works on any static host.

To add a part, read [CONTRIBUTING.md](CONTRIBUTING.md).

To check a change locally, install Chromium once with `npx playwright install chromium`, then run `npm run check`. To regenerate the CSS, WPF and Android tokens after editing `tokens/tokens.json`, run `npm run tokens:build`.

## Install in an app

This repository is the registry: the shadcn CLI reads `registry.json` and the files from GitHub, so there is no server to run and nothing to set up. In a React app with Tailwind 4 and a `components.json`:

```sh
npx shadcn@latest add enesoglu/enesoglu-ui/button enesoglu/enesoglu-ui/font
npx shadcn@latest list enesoglu/enesoglu-ui
npx shadcn@latest search enesoglu/enesoglu-ui --query date
```

A part brings what it needs: the button pulls in `tokens.css`, the motion presets and its class name helper. To see what an update would change, add `--diff`.

### Start a new app

```sh
npm create vite@latest my-app -- --template react-ts --no-interactive
cd my-app
npm install
npm install -D tailwindcss@4 @tailwindcss/vite@4
cat > components.json <<'JSON'
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/ui", "lib": "@/lib" }
}
JSON
npx shadcn@latest add enesoglu/enesoglu-ui/button enesoglu/enesoglu-ui/font --yes
```

In `tsconfig.json` and `tsconfig.app.json`, add the `@` alias to `compilerOptions` (`tsconfig.json` has none yet):

```json
"compilerOptions": {
  "paths": { "@/*": ["./src/*"] }
}
```

In `vite.config.ts`, add the Tailwind plugin and let Vite read that alias. Without `tsconfigPaths`, `npm run build` passes but `npm run dev` cannot find `@/` imports:

```ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { tsconfigPaths: true },
});
```

Replace `src/index.css` with:

```css
@import "tailwindcss";
@import "../tokens.css";
@import "./fonts/onest.css";
@import "./brand/motion.css";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

Then a part is an import away:

```tsx
import { Button } from "@/ui/button";

export default function App() {
  return <main data-app="qr"><Button>Save</Button></main>;
}
```

### For coding agents

Put this in the `AGENTS.md` or `CLAUDE.md` of the app:

```md
The interface is built from enesoglu-ui. Before writing a component, look for it in
`npx shadcn@latest list enesoglu/enesoglu-ui`, which prints every part with one line about it
(`search --query <word>` also returns many unrelated parts), and install it with
`npx shadcn@latest add enesoglu/enesoglu-ui/<name>`. Setup and rules:
https://github.com/enesoglu/enesoglu-ui#readme
Use token colours only. Do not edit `tokens.css`, `src/brand` or `src/fonts`.
```

An agent that can run commands needs nothing else.

## Use in an app

Set `data-app` on `<html>` (`enesoglu`, `rolla`, `receipt`, `qr`, `cv` or `relay`) and `data-theme="dark"` for dark mode. A Dialog, Sheet or open Select list is mounted at the end of `<body>`; if `data-app` sits lower than `<html>`, pass it to them as the `data-app` prop.

`Button` and `IconButton` have `type="button"` by default. In a form, pass `type="submit"` or `type="reset"`.

### Theme before the first paint

`enesoglu/enesoglu-ui/theme-dot` (also pulled in by `enesoglu/enesoglu-ui/app-shell`) installs `public/theme-init.js`. Load it in `<head>` with a plain blocking script, before the stylesheet:

```html
<script src="/theme-init.js"></script>
```

This works under a content security policy that allows only your own scripts (`script-src 'self'`). If you prefer it inline, put the string `noFlashThemeScript` from `src/brand/theme.ts` in a `<script>` in `<head>`; a strict policy then needs a nonce or the script's hash.

The theme follows the device, also while the page is open, until the visitor chooses with the theme dot.

The registry marks the tokens, Onest font, brand shapes and motion presets as system-owned. Keep those files as distributed. Review updates to copied components as a diff before applying them.

## Licence

The code is under the [MIT licence](LICENSE). It does not cover the enesoglu name, the app names, or the logos and app shapes in `src/brand` and `public`: please do not use them for your own product. The Onest font has its own licence, the SIL Open Font License, in [`src/fonts/LICENSE`](src/fonts/LICENSE).
