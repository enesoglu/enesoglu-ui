/**
 * The looks that several components share, as Tailwind class strings. Use them
 * instead of writing the same classes again, so a field, a list or a window is
 * drawn the same way everywhere.
 */

/** The keyboard focus ring: 3 px, 2 px away. `ink` on the page. */
export const focusRing =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** A native control that is off: 40 % and no pointer. */
export const disabledControl = "disabled:pointer-events-none disabled:opacity-40";

const field = "rounded-control border-2 border-edge bg-paper text-base text-ink";

/** Words typed into a field: the text cursor is the one coloured thing. */
const typed = "caret-accent placeholder:text-quiet outline-none";

/**
 * A box to type in or press, on the control itself: an input, a textarea or a
 * select trigger. The border is 3 px `ink` on focus and 3 px `error` when
 * `aria-invalid` is set, with the focus ring around it. Off, the words stay readable
 * in `quiet` and only the box and its icons fade; read-only, the border is 1 px `line`. Add the height: `h-control`, or `min-h-30` for lines.
 */
export const fieldBox = [
  field,
  typed,
  "px-4 focus:border-[3px] focus:border-ink",
  "aria-invalid:border-[3px] aria-invalid:border-error",
  // the error keeps its border, so focus shows around it
  "aria-invalid:focus:outline-solid aria-invalid:focus:outline-3 aria-invalid:focus:outline-offset-2 aria-invalid:focus:outline-ink",
  "disabled:cursor-not-allowed disabled:border-edge/40 disabled:text-quiet disabled:[&_svg]:opacity-40",
  // a select trigger is a button: it has data-readonly instead of the attribute
  "[&:is([readonly],[data-readonly]):not(:focus,[aria-invalid=true])]:border [&:is([readonly],[data-readonly]):not(:focus,[aria-invalid=true])]:border-line",
].join(" ");

/** The same box around an input with something beside it: an icon, a unit, a button. */
export const fieldShell = [
  field,
  "flex h-control min-w-0 items-center gap-2 px-4",
  "has-[input:focus]:border-[3px] has-[input:focus]:border-ink",
  "has-[input[aria-invalid=true]]:border-[3px] has-[input[aria-invalid=true]]:border-error",
  "has-[input[aria-invalid=true]:focus]:outline-3 has-[input[aria-invalid=true]:focus]:outline-offset-2 has-[input[aria-invalid=true]:focus]:outline-ink",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:border-edge/40 has-[input:disabled]:text-quiet has-[input:disabled]:[&_svg]:opacity-40",
  "[&:has(input[readonly]):not(:has(input:focus,input[aria-invalid=true]))]:border [&:has(input[readonly]):not(:has(input:focus,input[aria-invalid=true]))]:border-line",
].join(" ");

/** The input inside `fieldShell`. */
export const fieldShellInput = `h-full min-w-0 flex-1 bg-transparent ${typed} disabled:cursor-not-allowed`;

/** The positioner of anything that floats over the page: list, menu, popover. */
export const popupLayer = "z-popup outline-none";

/** The surface that floats: paper, a 1 px `line` border, radius 14 px. */
export const popupSurface = "rounded-control border border-line bg-paper text-base text-ink outline-none";

/** The inside of a floating list: at least as wide as its trigger, scrolls when long. */
export const popupList =
  "max-h-[min(18rem,var(--available-height,18rem))] min-w-(--anchor-width) overflow-y-auto p-1.5";

/**
 * One row of a floating list. Base UI sets `data-highlighted` while the row is
 * hovered or walked to, `data-selected` or `data-checked` on the chosen one.
 */
export const listItem = [
  "group flex min-h-target cursor-pointer items-center gap-2 rounded-item px-4 py-2.5 outline-none",
  "data-[highlighted]:bg-line data-[selected]:font-extrabold data-[checked]:font-extrabold",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
].join(" ");

/** On the `Dot` of a `listItem`: it keeps its space and shows on the chosen row. */
export const listItemDot = "invisible group-data-[selected]:visible group-data-[checked]:visible";

const windowMove = "transition-[opacity,transform,translate] duration-row ease-brand";

/** The see-through layer behind a window: half the page in light, 70 % in dark. */
export const windowBackdrop = [
  "fixed inset-0 z-window bg-black/50 dark:bg-black/70",
  "transition-opacity duration-row ease-brand",
  "motion-safe:data-[starting-style]:opacity-0 motion-safe:data-[ending-style]:opacity-0",
].join(" ");

/** The full-screen box that places a window. */
export const windowViewport = "fixed inset-0 z-window overflow-y-auto";

/** A window in the middle of the screen: radius 24 px, 32 px inside. Add the width. */
export const windowSurface = [
  "w-full rounded-window bg-paper p-8 text-ink outline-none dark:border dark:border-line",
  windowMove,
  "motion-safe:data-[starting-style]:translate-y-2 motion-safe:data-[starting-style]:opacity-0",
  "motion-safe:data-[ending-style]:translate-y-2 motion-safe:data-[ending-style]:opacity-0",
].join(" ");

/** A window that stands on the bottom edge: rounded on top only. Add the width. */
export const sheetSurface = [
  "w-full rounded-t-window bg-paper p-8 text-ink outline-none dark:border dark:border-line",
  windowMove,
  "motion-safe:data-[starting-style]:translate-y-full",
  "motion-safe:data-[ending-style]:translate-y-full motion-safe:data-[ending-style]:opacity-0",
].join(" ");

/** The title of a window, 28 px 800. */
export const windowTitle = "text-[28px]/[1.15] font-extrabold text-ink";

/** The words under the title. */
export const windowText = "mt-4 text-base text-quiet";

/** The buttons at the end of a window. */
export const windowActions = "mt-8 flex flex-wrap gap-3";

/** A list drawn as rows: a 1 px `line` above each one and below the last. */
export const rows = "divide-y divide-line border-y border-line";

/** One row of `rows`: 56 px or more, words at the left, value at the right. */
export const row = "flex min-h-row items-center justify-between gap-4 py-3";
