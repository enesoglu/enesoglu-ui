import type { ComponentProps } from "react";
import { rows as rowLines } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * The lines of what is coming, flat and still, in the size of the real thing
 * so nothing jumps when it arrives. Nothing shimmers: one dot hops at the
 * first line to show that work goes on. Screen readers hear the label only.
 */

export interface SkeletonProps extends Omit<ComponentProps<"div">, "children"> {
  /** `text` is a paragraph, `rows` a list with dividers, `table` has columns, `block` one box for a picture. */
  shape?: "text" | "rows" | "table" | "block";
  /** Lines of text, rows of a list or rows of a table. */
  lines?: number;
  /** Columns of a table. */
  columns?: number;
  /** The hopping dot. Leave it to one skeleton when a page has several. */
  dot?: boolean;
  /** What is loading, for screen readers. Give the skeletons after the first an empty label. */
  label?: string;
}

/** Uneven like words, and the same on every render. */
const widths = ["w-[62%]", "w-[48%]", "w-[74%]", "w-[55%]", "w-[68%]"];
const textWidths = ["w-full", "w-[92%]", "w-[97%]", "w-[88%]"];

const bar = "block rounded-mark bg-line";

export function Skeleton({
  shape = "text",
  lines = 3,
  columns = 3,
  dot = true,
  label = "Loading",
  className,
  ...rest
}: SkeletonProps) {
  const each = (count: number) => Array.from({ length: count }, (_, index) => index);
  const hopping = (index: number) => dot && index === 0 && <Dot hop />;

  return (
    <div className={cn("w-full", shape === "block" && "relative h-40", className)} {...rest}>
      {label && (
        <span role="status" className="sr-only">
          {label}
        </span>
      )}
      {shape === "text" && (
        <div aria-hidden="true" className="max-w-[65ch]">
          {each(lines).map((index) => (
            <div key={index} className="flex h-6 items-center gap-2.5">
              {hopping(index)}
              <span
                className={cn(
                  bar,
                  "h-3 min-w-0",
                  index === lines - 1 && lines > 1 ? "w-[58%]" : textWidths[index % textWidths.length],
                )}
              />
            </div>
          ))}
        </div>
      )}
      {shape === "rows" && (
        <div aria-hidden="true" className={rowLines}>
          {each(lines).map((index) => (
            <div key={index} className="flex h-row items-center justify-between gap-10">
              <span className="flex min-w-0 flex-1 items-center gap-2.5">
                {hopping(index)}
                <span className={cn(bar, "h-3", widths[index % widths.length])} />
              </span>
              <span className={cn(bar, "h-3", index % 2 ? "w-12" : "w-16")} />
            </div>
          ))}
        </div>
      )}
      {shape === "table" && (
        <div aria-hidden="true" className={cn(rowLines, "border-t-0")}>
          {each(lines + 1).map((index) => (
            <div
              key={index}
              className={cn("grid items-center gap-6", index === 0 ? "h-target" : "h-row")}
              style={{ gridTemplateColumns: `2fr repeat(${Math.max(columns - 1, 0)}, minmax(0, 1fr))` }}
            >
              {each(columns).map((column) => (
                <span key={column} className="flex min-w-0 items-center gap-2.5">
                  {column === 0 && hopping(index)}
                  <span
                    className={cn(
                      bar,
                      index === 0 ? "h-2 w-12" : `h-3 ${widths[(index + column * 2) % widths.length]}`,
                      column > 0 && column === columns - 1 && "ms-auto",
                    )}
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
      {shape === "block" && (
        <div aria-hidden="true" className="flex h-full items-end rounded-control bg-line p-4">
          {hopping(0)}
        </div>
      )}
    </div>
  );
}
