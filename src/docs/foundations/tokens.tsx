import tokens from "../../../tokens/tokens.json";
import type { Doc } from "../../showcase/doc";

/** Every colour of the page follows the theme; the accent follows `data-app`. */
function Colours() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-6">
      {[
        "bg-ink",
        "bg-paper",
        "bg-fixed",
        "bg-quiet",
        "bg-line",
        "bg-edge",
        "bg-error",
        "bg-accent",
        "bg-accent-text",
      ].map((name) => (
        <li key={name}>
          <span className={`block h-14 rounded-item border border-line ${name}`} />
          <span className="mt-2 block text-base">{name}</span>
        </li>
      ))}
    </ul>
  );
}

/** One value in the app colour; everything else in the greys of the page. */
function ChartColours() {
  return (
    <div className="grid max-w-120 gap-3">
      <span className="h-6 w-full bg-chart-value" />
      <span className="h-6 w-3/4 bg-chart-compare" />
      <span className="h-6 w-1/2 bg-chart-rest" />
      <span className="border-t border-chart-grid" />
    </div>
  );
}

/** `rounded-mark`, `rounded-item`, `rounded-control` and `rounded-window`. */
function Radii() {
  return (
    <div className="flex flex-wrap gap-6">
      <span className="size-20 rounded-mark border-2 border-edge" />
      <span className="size-20 rounded-item border-2 border-edge" />
      <span className="size-20 rounded-control border-2 border-edge" />
      <span className="size-20 rounded-window border-2 border-edge" />
    </div>
  );
}

/** `target` is the smallest thing to touch, `control` is higher on phones. */
function Heights() {
  return (
    <div className="grid max-w-120 gap-3 text-base">
      <span className="flex h-target items-center border-y border-line">h-target, 44 px</span>
      <span className="flex h-control items-center border-y border-line">h-control, 52 or 60 px</span>
      <span className="flex h-row items-center border-y border-line">h-row, 56 px</span>
      <span className="flex h-row-tall items-center border-y border-line">h-row-tall, 84 px</span>
    </div>
  );
}

/** Use `duration-row` and `z-popup`; never a number of your own. */
function TimesAndLayers() {
  return (
    <dl className="grid max-w-120 grid-cols-2 gap-x-10 gap-y-2 text-base">
      {[...Object.entries(tokens.duration).map(([name, value]) => [`duration-${name}`, value]),
        ...Object.entries(tokens.layer).map(([name, value]) => [`z-${name}`, value])].map(([name, value]) => (
        <div key={name} className="flex justify-between border-b border-line py-2">
          <dt>{name}</dt>
          <dd className="font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default {
  use: "The colours, sizes, times and layers of every app, from one file.",
  examples: { Colours, ChartColours, Radii, Heights, TimesAndLayers },
  keys: [],
} satisfies Doc;
