"use client";

import type { ComponentProps, ReactNode } from "react";
import { ChartTable, plainNumber, showsLabel, ticks, useReadout } from "../lib/chart";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * How something went over time. The first line is in the app colour; others
 * to compare with are thin, grey and dashed, each in its own way. Above the
 * chart stands what is read: the point and the value of every line, at rest
 * the last one. It is the legend too, so nothing floats over the lines.
 *
 * `step` holds a value until the next one, for prices. A `null` is a gap.
 */

export interface LineChartSeries {
  /** Name of the line. */
  label: string;
  /** One value for each label of the axis, `null` where there is none. */
  values: (number | null)[];
}

export interface LineChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** Name of the chart for screen readers. */
  label: string;
  /** The points of the axis, in order: "24 Sep". They stand at equal distances. */
  labels: string[];
  /** The lines. The first is the one that matters; up to three more to compare. */
  series: LineChartSeries[];
  /** Writes a value: money, a unit. */
  format?: (value: number) => string;
  /** Writes the values of the axis, when they can be shorter: "₺120" for "₺119.50". */
  formatAxis?: (value: number) => string;
  /** `straight` joins the points, `step` holds each value until the next. */
  shape?: "straight" | "step";
  /** Starts the axis at zero instead of near the lowest value. */
  fromZero?: boolean;
  /** Height of the plot in pixels, without the words. */
  height?: number;
  /** Written for a gap. */
  missing?: string;
  /** Shown when there are no values. */
  empty?: ReactNode;
}

const dashes = [undefined, "7 5", "2 4", "12 4 2 4"];

export function LineChart({
  label,
  labels,
  series,
  format = plainNumber,
  formatAxis = format,
  shape = "straight",
  fromZero = false,
  height = 200,
  missing = "–",
  empty = "Nothing to show yet",
  className,
  ...rest
}: LineChartProps) {
  const count = labels.length;
  const known = series.flatMap(({ values }) => values.slice(0, count)).filter((value) => value !== null);
  const write = (value: number | null | undefined) => (value === null || value === undefined ? missing : format(value));
  // at rest the last point of the first line
  const lastKnown = series[0]?.values.slice(0, count).reduce<number>((last, value, index) => (value === null ? last : index), -1) ?? -1;
  const resting = lastKnown < 0 ? count - 1 : lastKnown;

  const { active, plot } = useReadout({
    label,
    count,
    start: resting,
    at: (fraction) => Math.round(fraction * (count - 1)),
    text: (index) =>
      `${labels[index]}: ${
        series.length === 1
          ? write(series[0].values[index])
          : series.map((line) => `${line.label} ${write(line.values[index])}`).join(", ")
      }`,
  });

  if (known.length === 0) {
    return (
      <figure aria-label={label} className={className} {...rest}>
        <div className="flex items-end border-b border-line pb-4 text-base text-quiet" style={{ height }}>
          {empty}
        </div>
      </figure>
    );
  }

  const lowest = Math.min(...known, ...(fromZero ? [0] : []));
  const highest = Math.max(...known, ...(fromZero ? [0] : []));
  const axis = ticks(lowest, highest, height < 150 ? 2 : 3);
  const [bottom, top] = [axis[0], axis[axis.length - 1]];
  const x = (index: number) => (count === 1 ? 50 : (index / (count - 1)) * 100);
  const y = (value: number) => ((top - value) / (top - bottom)) * 100;

  const path = (values: (number | null)[]) => {
    let drawing = false;
    return values
      .slice(0, count)
      .map((value, index) => {
        if (value === null) {
          drawing = false;
          return "";
        }
        const to = drawing ? (shape === "step" ? `H${x(index)}V${y(value)}` : `L${x(index)} ${y(value)}`) : `M${x(index)} ${y(value)}`;
        drawing = true;
        return to;
      })
      .join("");
  };
  /** A value between two gaps has no line, so it needs its point. */
  const alone = (values: (number | null)[], index: number) => (values[index - 1] ?? null) === null && (values[index + 1] ?? null) === null;

  const read = active ?? resting;
  const every = { narrow: Math.max(Math.ceil((count - 1) / 3.3), 1), wide: Math.max(Math.ceil((count - 1) / 8), 1) };

  return (
    <figure aria-label={label} className={cn("@container relative", className)} {...rest}>
      <div aria-hidden="true" className="mb-5 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-base/6">
        <span className={cn("text-quiet", series.length > 1 && "w-full @lg:w-auto @lg:min-w-20")}>{labels[read]}</span>
        {series.map((line, index) => (
          <span key={index} data-series={index} className="inline-flex items-center gap-2">
            {series.length > 1 && (
              <>
                <svg width="24" height="6" className="shrink-0">
                  <line
                    x1="0"
                    x2="24"
                    y1="3"
                    y2="3"
                    strokeDasharray={dashes[index % dashes.length]}
                    className={index === 0 ? "stroke-chart-value stroke-3" : "stroke-chart-compare stroke-2"}
                  />
                </svg>
                <span className="text-quiet">{line.label}</span>
              </>
            )}
            <span className="font-bold text-ink">{write(line.values[read])}</span>
          </span>
        ))}
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
        <div aria-hidden="true" className="relative text-sm/5 text-quiet tabular-nums" style={{ height }}>
          {axis.map((value) => (
            <span key={value}>
              {/* this one gives the column its width */}
              <span className="invisible block h-0 overflow-hidden">{formatAxis(value)}</span>
              <span className="absolute end-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${y(value)}%` }}>
                {formatAxis(value)}
              </span>
            </span>
          ))}
        </div>
        <div className="relative">
          <svg aria-hidden="true" className="absolute inset-x-0 top-0 w-full overflow-visible" style={{ height }}>
            {axis.map((value) => (
              <line key={value} x1="0" x2="100%" y1={`${y(value)}%`} y2={`${y(value)}%`} className="stroke-chart-grid" />
            ))}
          </svg>
          {/* the points keep clear of the ends of the grid, so their rings stay whole */}
          <div {...plot} className={cn("relative mx-3 touch-pan-y rounded-item", focusRing)}>
            <svg aria-hidden="true" className="block w-full overflow-visible" style={{ height }}>
              {active !== null && <line x1={`${x(active)}%`} x2={`${x(active)}%`} y1="0" y2="100%" className="stroke-edge" />}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="overflow-visible">
                {series
                  .map((line, index) => (
                    <path
                      key={index}
                      d={path(line.values)}
                      fill="none"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                      strokeLinecap={index === 0 ? "round" : "butt"}
                      strokeDasharray={dashes[index % dashes.length]}
                      className={index === 0 ? "stroke-chart-value stroke-3" : "stroke-chart-compare stroke-2"}
                    />
                  ))
                  // the first line lies on top
                  .reverse()}
              </svg>
              {series
                .map((line, index) =>
                  line.values.slice(0, count).map((value, point) => {
                    if (value === null) return null;
                    const chosen = point === active;
                    const last = index === 0 && point === lastKnown;
                    const marked = index === 0 && count <= 12;
                    if (!chosen && !last && !marked && !alone(line.values, point)) return null;
                    const filled = chosen || (last && active === null) || index > 0;
                    return (
                      <circle
                        key={`${index}-${point}`}
                        data-point={point}
                        cx={`${x(point)}%`}
                        cy={`${y(value)}%`}
                        r={index === 0 ? (chosen ? 7 : filled ? 6 : 4.5) : 4}
                        className={cn(
                          index === 0
                            ? cn("stroke-chart-value stroke-3", filled ? "fill-chart-value" : "fill-paper")
                            : "fill-chart-compare",
                        )}
                      />
                    );
                  }),
                )
                .reverse()}
            </svg>
            <div aria-hidden="true" className="relative mt-3 h-6 text-sm/6">
              {labels.map((words, index) => {
                const narrow = showsLabel(index, every.narrow, count - 1, active);
                const wide = showsLabel(index, every.wide, count - 1, active);
                return (
                  <span
                    key={index}
                    className={cn(
                      "absolute whitespace-nowrap",
                      index === active ? "font-bold text-ink" : "text-quiet",
                      !narrow && "hidden",
                      wide ? "@lg:block" : "@lg:hidden",
                    )}
                    // the first starts and the last ends at its point, so none leaves the chart
                    style={{
                      left: `${x(index)}%`,
                      transform: `translateX(-${x(index) % 100 === 0 ? x(index) : 50}%)`,
                    }}
                  >
                    {words}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <ChartTable
        caption={label}
        columns={series.map((line) => line.label)}
        rows={labels.map((words, index) => ({ label: words, values: series.map((line) => write(line.values[index])) }))}
      />
    </figure>
  );
}
