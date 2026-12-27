# Adding a part

One part is four new files that share one name, such as `number-field`. No other file changes, except the assembled `registry.json`.

| File | Holds |
| --- | --- |
| `src/ui/<name>.tsx` | The component. Its props interface is named `<Component>Props` and every prop has a comment: the props table is read from it. |
| `registry/<name>.json` | Name, title, description, npm `dependencies`, `registryDependencies` and files. |
| `src/docs/<group>/<name>.tsx` | The showcase page. The folder is the group in the sidebar. |
| `tests/<name>.test.tsx` | What the part does, by role and name. |

Then run `npm run registry:assemble` and commit `registry.json` with the rest. After merging two branches that both add parts, run it again.

A part that opens something, or that has its own keys, also gets `e2e/<name>.spec.ts`. Use `expectAccessible(page, '[role="dialog"]')` from `e2e/checks.ts` while it is open. The page itself needs no browser test: `e2e/pages.spec.ts` finds it and checks it in light and dark, at 390 and 1440 px.

## Example

```json
{
  "name": "note",
  "type": "registry:ui",
  "title": "Note",
  "description": "A sentence beside the content.",
  "registryDependencies": ["@enesoglu/tokens", "@enesoglu/utils"],
  "files": ["src/ui/note.tsx"]
}
```

```tsx
import type { Doc } from "../../showcase/doc";
import { Note } from "../../ui/note";

/** This comment is the sentence beside the example. */
function Default() {
  return <Note>Prices include tax.</Note>;
}

export default {
  use: "Adds something the reader should know but need not act on.",
  examples: { Default },
  keys: [],
} satisfies Doc;
```

`keys` takes pairs such as `["Escape", "Closes it"]`. `preview` replaces the first example in the overview; `wide: true` gives it a full row there.

## What to build on

- `src/lib/styles.ts`: `focusRing`, `disabledControl`, `fieldBox`, `fieldShell` with `fieldShellInput`, `popupLayer`, `popupSurface`, `popupList`, `listItem`, `listItemDot`, `windowBackdrop`, `windowViewport`, `windowSurface`, `sheetSurface`, `windowTitle`, `windowText`, `windowActions`, `rows`, `row`.
- `Field` for label, hint, error and required; `FieldWords` for their props. Set `group` for a set of controls.
- `Dot`, `CloseButton`, `IconButton` and `Button` with `size="small"`, `Icon`.
- Tokens as classes: `h-control`, `min-h-target`, `min-h-row`, `h-row-tall`, `rounded-mark`, `rounded-item`, `rounded-control`, `rounded-window`, `duration-press`, `duration-dot`, `duration-row`, `duration-figures`, `duration-wide`, `ease-brand`, `ease-wide`, `z-sticky`, `z-window`, `z-popup`, `z-toast`, `bg-chart-value`, `bg-chart-compare`, `bg-chart-rest`, `border-chart-grid`.
- `"use client"` on the first line of a part with a hook or an event handler, so that a server page of Next.js can import it.
- Behaviour comes from Base UI. `cn` joins classes and does not settle conflicts between them.

## Brand rules in code

- Only token colours. The app colour (`accent`, `accent-text`) marks what is current, one value or the primary button. No gradients, shadows, tints or cards: lists are rows with 1 px `line`.
- Errors come with an icon or words. A button that deletes has the trash icon and names the action, because the red of qr is near the error colour. Text is in sentence case.
- 44 px for everything that can be pressed, also at 390 px. The focus ring is always visible.
- Motion answers an action, uses the tokens and stops with reduced motion (`motion-safe:` or `motion-reduce:`).
- What is mounted at the end of `<body>` takes a `data-app` prop.

## Done

- `npm run check` passes.
- You looked at the page in light and dark, at 390 px and full width, and used it with the keyboard alone.
- Every state is on the page: rest, chosen, error, disabled, busy, empty and long words, as far as the part has them.
