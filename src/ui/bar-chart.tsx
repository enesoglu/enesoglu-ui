"use client";

import type { ComponentProps, ReactNode } from "react";
import { ChartTable, plainNumber, showsLabel, useReadout } from "../lib/chart";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * Amounts side by side, such as the months of a year. One bar is in the app
 * colour, the others are grey, and the values stand on the bars. Where they
 * do not fit only the chosen one is written; the pointer or the arrow keys
 * read the others.
 *
 * Use it for a few short labels in an order. For names, use the share bar.
 */

export interface BarChartItem {
  /** Words under the bar: short, such as "Nov". */
  label: string;
  /** Its height. Below zero the bar hangs under the line. */
  value: number;
  /** The label in full for reading out: "November 2026". */
  name?: string;
}

export interface BarChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** Name of the chart for screen readers. */
  label: string;
  /** The bars, in order. */
  data: BarChartItem[];
  /** The `label` of the bar in the app colour. */
  highlight?: string;
  /** Writes a value: money, a unit. Keep it short. */
  format?: (value: number) => string;
  /** Height of the bars in pixels, without the words. */
  height?: number;
  /** Shown when there are no bars. */
  empty?: ReactNode;
}

export function BarChart({
  label,
  data,
  highlight,
  format = plainNumber,
  height = 200,
  empty = "Nothing to show yet",
  className,
  ...rest
}: BarChartProps) {
  const count = data.length;
  // the gap is a tenth of a bar; under four bars they do not grow any wider
  const places = Math.max(count, 4);
  const values = data.map((item) => item.value);
  const chosen = highlight === undefined ? -1 : data.findIndex((item) => item.label === highlight);
  const top = Math.max(0, ...values);
  const bottom = Math.min(0, ...values);
  const range = top - bottom || 1;

  const { active, plot } = useReadout({
    label,
    count,
    start: chosen >= 0 ? chosen : count - 1,
    at: (fraction) => Math.floor(fraction * places),
    text: (index) => (data[index] ? `${data[index].name ?? data[index].label}: ${format(data[index].value)}` : ""),
  });

  if (count === 0) {
    return (
      <figure aria-label={label} className={className} {...rest}>
        <div className="flex items-end border-b border-line pb-4 text-base text-quiet" style={{ height }}>
          {empty}
        </div>
      </figure>
    );
  }

  const width = 100 / (places + 0.1 * (places - 1));
  const middle = (index: number) => index * width * 1.1 + width / 2;
  const down = (value: number) => ((top - value) / range) * 100;

  // where there is no room for every value: the one that is read, chosen or highest
  const single = active ?? (chosen >= 0 ? chosen : values.indexOf(Math.max(...values)));
  const anchor = chosen >= 0 ? chosen : count - 1;
  const every = { narrow: Math.ceil(count / 6), wide: Math.ceil(count / 14) };

  return (
    <figure aria-label={label} className={cn("@container relative", className)} {...rest}>
      <div {...plot} className={cn("touch-pan-y rounded-control", focusRing)}>
        <div className={cn("pt-7", bottom < 0 && "pb-7")}>
          <div className="relative" style={{ height }}>
            <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
              {data.map((item, index) => (
                <rect
                  key={index}
                  x={`${index * width * 1.1}%`}
                  width={`${width}%`}
                  y={`${down(Math.max(item.value, 0))}%`}
                  height={`${(Math.abs(item.value) / range) * 100}%`}
                  rx={Math.min(8, 60 / places + 2)}
                  className={cn(
                    "motion-safe:transition-[y,height] motion-safe:duration-figures motion-safe:ease-brand",
                    index === chosen ? "fill-chart-value" : index === active ? "fill-ink" : "fill-chart-rest",
                  )}
                />
              ))}
              <line x1="0" x2="100%" y1={`${down(0)}%`} y2={`${down(0)}%`} className="stroke-chart-grid" />
            </svg>
            {data.map((item, index) => {
              const narrow = count <= 4 || index === single;
              const wide = count <= 8 || index === single;
              if (!narrow && !wide) return null;
              // alone it may be wider than its bar: it stands clear of the bars beside it
              const near = count > 6 ? values.slice(Math.max(index - 1, 0), index + 2) : [item.value];
              const clear = item.value < 0 ? Math.min(...near) : Math.max(...near);
              const strong = index === single && (active !== null || chosen >= 0);
              const edge = item.value < 0 ? "top" : "bottom";
              const distance = (value: number) => `calc(${item.value < 0 ? down(value) : 100 - down(value)}% + 6px)`;
              return (
                <span
                  key={index}
                  aria-hidden="true"
                  data-value={index}
                  className={cn(
                    "pointer-events-none absolute -translate-x-1/2 text-sm/5 whitespace-nowrap",
                    strong ? "font-bold text-ink" : "text-quiet",
                    edge === "top" ? "top-(--near) @lg:top-(--own)" : "bottom-(--near) @lg:bottom-(--own)",
                    !narrow && "hidden @lg:block",
                  )}
                  style={{
                    // over the middle of its bar, but never outside the chart
                    left: `clamp(1.5rem, ${middle(index)}%, 100% - 1.5rem)`,
                    ...{ "--near": distance(clear), "--own": distance(count <= 8 ? item.value : clear) },
                  }}
                >
                  {format(item.value)}
                </span>
              );
            })}
          </div>
        </div>
        <div aria-hidden="true" className="relative mt-2 h-6 text-sm/6">
          {data.map((item, index) => {
            const narrow = showsLabel(index, every.narrow, anchor, active);
            const wide = showsLabel(index, every.wide, anchor, active);
            return (
              <span
                key={index}
                className={cn(
                  "absolute -translate-x-1/2 whitespace-nowrap",
                  index === (active ?? chosen) ? "font-bold text-ink" : "text-quiet",
                  !narrow && "hidden",
                  wide ? "@lg:block" : "@lg:hidden",
                )}
                style={{ left: `clamp(0.5rem, ${middle(index)}%, 100% - 0.5rem)` }}
              >
                {item.label}
              </span>
            );
          })}
        </div>
      </div>
      <ChartTable
        caption={label}
        columns={[label]}
        rows={data.map((item) => ({ label: item.name ?? item.label, values: [format(item.value)] }))}
      />
    </figure>
  );
}
