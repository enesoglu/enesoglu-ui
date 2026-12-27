import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";

/**
 * What the charts share. A chart is SVG in percent, so it needs no measuring
 * and is right in the HTML of a server. Its words are HTML beside the SVG.
 * Every chart also has its values as a table for screen readers.
 */

/** Digits in groups. The same on a server and in every browser. */
export const plainNumber = (value: number) => value.toLocaleString("en");

/** Round numbers from at or below `min` to at or above `max`, in about `steps` steps. */
export function ticks(min: number, max: number, steps = 3): number[] {
  if (min === max) {
    const room = Math.abs(min) * 0.1 || 1;
    return ticks(min - room, max + room, steps);
  }
  const rough = (max - min) / steps;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rough * 0.999)!;
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);
  // through a string: 3 * 0.1 must read 0.3
  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
}

/**
 * Which labels of an axis are written so that they do not touch: one in
 * `every`, counted from `anchor`. The label that is read is always there and
 * its near neighbours make room.
 */
export function showsLabel(index: number, every: number, anchor: number, active: number | null) {
  if (index === active) return true;
  if (active !== null && Math.abs(index - active) < every) return false;
  return (index - anchor) % every === 0;
}

interface ReadoutOptions {
  /** Name of the chart. */
  label: string;
  /** How many places there are to read. */
  count: number;
  /** Where the keyboard starts. */
  start: number;
  /** The place under a point, from 0 at the left to 1 at the right. */
  at: (fraction: number) => number;
  /** What is read out at a place. */
  text: (index: number) => string;
}

/**
 * Reading a chart point by point. The plot is one stop for the keyboard and
 * acts as a slider: the arrow keys walk the points and each is read out. The
 * pointer picks the nearest point. Spread `plot` on the element of the plot.
 */
export function useReadout({ label, count, start, at, text }: ReadoutOptions) {
  const [held, setActive] = useState<number | null>(null);
  const last = count - 1;
  const active = held === null ? null : Math.min(held, last);
  const now = active ?? start;

  const plot = {
    role: "slider",
    tabIndex: 0,
    // time runs to the right in every language, and the SVG does too
    dir: "ltr",
    "aria-label": label,
    "aria-valuemin": 1,
    "aria-valuemax": count,
    "aria-valuenow": now + 1,
    "aria-valuetext": text(now),
    onFocus: () => setActive((current) => current ?? start),
    onBlur: (event: FocusEvent) => {
      if (event.target === event.currentTarget) setActive(null);
    },
    onKeyDown: (event: KeyboardEvent) => {
      const next = {
        ArrowRight: now + 1,
        ArrowUp: now + 1,
        ArrowLeft: now - 1,
        ArrowDown: now - 1,
        Home: 0,
        End: last,
      }[event.key];
      if (next === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      setActive(Math.min(Math.max(next, 0), last));
    },
    onPointerMove: (event: PointerEvent) => pick(event),
    onPointerDown: (event: PointerEvent) => pick(event),
    onPointerLeave: (event: PointerEvent) => {
      // a finger leaves as soon as it is lifted: what it picked stays
      if (event.pointerType !== "touch" && document.activeElement !== event.currentTarget) setActive(null);
    },
  } as const;

  function pick(event: PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0) return;
    const fraction = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    setActive(Math.min(Math.max(at(fraction), 0), last));
  }

  return { active, plot };
}

export interface ChartTableProps {
  /** Name of the chart. */
  caption: string;
  /** Headings of the value columns. */
  columns: string[];
  /** The label of each row and its values, as written. */
  rows: { label: string; values: string[] }[];
}

/** The values of a chart for screen readers. */
export function ChartTable({ caption, columns, rows }: ChartTableProps) {
  return (
    // a table ignores the 1 px of `sr-only`, the box around it does not
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <td />
            {columns.map((column, index) => (
              <th key={index} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <th scope="row">{row.label}</th>
              {row.values.map((value, column) => (
                <td key={column}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
