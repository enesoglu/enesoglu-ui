# enesoglu-ui

Shared design tokens, brand parts and controls for the enesoglu apps. The shadcn registry copies the source into each app.

## Run the showcase

```sh
npm ci
npm run dev
```

The showcase displays all six app colours. Use a theme dot below the component sheet to switch between light and dark.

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

In an app, set `data-app` on `<html>` so popups mounted outside the React root inherit the same accent. Set `data-theme="dark"` on `<html>` for dark mode. If installing `@enesoglu/theme-dot` or `@enesoglu/app-header`, inline `noFlashThemeScript` from `src/brand/theme.ts` in `<head>` before the stylesheet. For the neutral enesoglu palette, see the `[data-app="enesoglu"]` rule in `src/app.css`.

The registry marks the tokens, Onest font, brand shapes and motion presets as system-owned. Keep those files as distributed. Review updates to copied components as a diff before applying them.

## Licence

The code is under the [MIT licence](LICENSE). It does not cover the enesoglu name, the app names, or the logos and app shapes in `src/brand` and `public`: please do not use them for your own product. The Onest font has its own licence, the SIL Open Font License, in [`src/fonts/LICENSE`](src/fonts/LICENSE).
