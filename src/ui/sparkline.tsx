import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * The shape of a few values in the height of a line of words: grey, with the
 * last value as a dot in the app colour. It has no axis, so the figure stands
 * beside it. For values to read, use the line chart.
 */

export interface SparklineProps extends Omit<ComponentProps<"svg">, "children" | "values"> {
  /** The values, in order. */
  values: number[];
  /** What it shows, in words: "Price since June, from ₺98 to ₺119.50". */
  label: string;
}

export function Sparkline({ values, label, className, ...rest }: SparklineProps) {
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const last = values.length - 1;
  // values that are all the same run through the middle
  const y = (value: number) => (range === 0 ? 50 : 100 - ((value - low) / range) * 100);
  return (
    <svg
      role="img"
      aria-label={label}
      // the padding is room for the dot at the end and for the line at its highest
      className={cn("block h-8 w-28 overflow-visible py-1.5 ps-0.5 pe-1.5", className)}
      {...rest}
    >
      {values.length > 1 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="overflow-visible">
          <polyline
            points={values.map((value, index) => `${(index / last) * 100},${y(value)}`).join(" ")}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-chart-rest stroke-2"
          />
        </svg>
      )}
      {values.length > 0 && <circle cx="100%" cy={`${y(values[last])}%`} r="4.5" className="fill-chart-value" />}
    </svg>
  );
}
