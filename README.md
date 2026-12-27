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

## Install from the local registry

In the registry checkout, build the item JSON and serve it using Vite:

```sh
npm run registry:build
npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
```

In another terminal, from an empty scratch directory, create a React + TypeScript Vite app and add a minimal shadcn configuration:

```sh
npm create vite@9.4.2 registry-smoke -- --template react-ts --no-interactive
cd registry-smoke
npm install
npm install -D tailwindcss@4 @tailwindcss/vite@4
cat > components.json <<'JSON'
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": { "config": "", "css": "src/index.css", "baseColor": "neutral", "cssVariables": true },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/ui", "lib": "@/lib" },
  "registries": { "@enesoglu": "http://127.0.0.1:4173/r/{name}.json" }
}
JSON
npx shadcn@4.24.1 add @enesoglu/button @enesoglu/font --yes
```

The registry key must be exactly `@enesoglu`: the items depend on each other by that name, so a renamed key cannot resolve them.

The button pulls in `tokens.css`, the motion presets and its class name helper. The `font` item adds Onest from npm; Vite bundles latin and latin-ext locally. In `vite.config.ts`, import `tailwindcss` from `@tailwindcss/vite` and add `tailwindcss()` to `plugins`. Replace `src/index.css` with:

```css
@import "tailwindcss";
@import "../tokens.css";
@import "./fonts/onest.css";
@import "./brand/motion.css";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

Replace `src/App.tsx` with:

```tsx
import { Button } from "./ui/button";

export default function App() {
  return <main data-app="qr"><Button>Save</Button></main>;
}
```

Run `npm run build` or `npm run dev` in the scratch app. The button uses the qr accent from the installed tokens.

## Use in an app

Set `data-app` on `<html>` (`enesoglu`, `rolla`, `receipt`, `qr`, `cv` or `relay`) and `data-theme="dark"` for dark mode. A Dialog, Sheet or open Select list is mounted at the end of `<body>`; if `data-app` sits lower than `<html>`, pass it to them as the `data-app` prop.

`Button` and `IconButton` have `type="button"` by default. In a form, pass `type="submit"` or `type="reset"`.

### Theme before the first paint

`@enesoglu/theme-dot` (also pulled in by `@enesoglu/app-header`) installs `public/theme-init.js`. Load it in `<head>` with a plain blocking script, before the stylesheet:

```html
<script src="/theme-init.js"></script>
```

This works under a content security policy that allows only your own scripts (`script-src 'self'`). If you prefer it inline, put the string `noFlashThemeScript` from `src/brand/theme.ts` in a `<script>` in `<head>`; a strict policy then needs a nonce or the script's hash.

The theme follows the device, also while the page is open, until the visitor chooses with the theme dot.

The registry marks the tokens, Onest font, brand shapes and motion presets as system-owned. Keep those files as distributed. Review updates to copied components as a diff before applying them.

## Licence

The code is under the [MIT licence](LICENSE). It does not cover the enesoglu name, the app names, or the logos and app shapes in `src/brand` and `public`: please do not use them for your own product. The Onest font has its own licence, the SIL Open Font License, in [`src/fonts/LICENSE`](src/fonts/LICENSE).
