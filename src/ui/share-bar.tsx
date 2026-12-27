"use client";

import type { ComponentProps, MouseEventHandler, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { plainNumber } from "../lib/chart";
import { cn } from "../lib/utils";

/**
 * What a whole is made of, as rows: name, bar, share and amount, the largest
 * first. The longest bar is the largest part, so small differences stay
 * visible. What is too small for a row of its own is added up in one last
 * grey row.
 */

export interface ShareBarItem {
  /** Name of the part. */
  label: string;
  /** Its amount. */
  value: number;
  /** Grey instead of the app colour: "No category". */
  muted?: boolean;
  /** Where the row goes. */
  href?: string;
  /** What the row does, when it goes nowhere. */
  onClick?: MouseEventHandler<HTMLElement>;
}

export interface ShareBarProps extends Omit<ComponentProps<"ul">, "children"> {
  /** Name of the list for screen readers. */
  label: string;
  /** The parts, in any order. */
  items: ShareBarItem[];
  /** The whole. Defaults to the sum of the parts. */
  total?: number;
  /** How many rows at most, the one for the rest included. */
  max?: number;
  /** Name of the last row. */
  otherLabel?: string;
  /** The `label` of the one part in the app colour; the others turn grey. */
  highlight?: string;
  /** Writes an amount: money, a unit. */
  format?: (value: number) => string;
  /** Writes a share; it gets 0.347 for 34.7%. */
  formatShare?: (share: number) => string;
  /** Shown when there are no parts. */
  empty?: ReactNode;
}

const percent = (share: number) => `${(share * 100).toFixed(1)}%`;

export function ShareBar({
  label,
  items,
  total,
  max = 6,
  otherLabel = "Other",
  highlight,
  format = plainNumber,
  formatShare = percent,
  empty = "Nothing to show yet",
  className,
  ...rest
}: ShareBarProps) {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const whole = total ?? items.reduce((sum, item) => sum + item.value, 0);
  const shown: ShareBarItem[] = sorted.length > max ? sorted.slice(0, max - 1) : sorted;
  if (sorted.length > max) {
    const other = sorted.slice(max - 1).reduce((sum, item) => sum + item.value, 0);
    shown.push({ label: otherLabel, value: other, muted: true });
  }
  const largest = Math.max(0, ...shown.map((item) => item.value));

  const opens = shown.some((item) => item.href !== undefined || item.onClick);

  if (items.length === 0) return <p className={cn("text-base text-quiet", className)}>{empty}</p>;

  return (
    <ul role="list" aria-label={label} className={cn("@container", className)} {...rest}>
      {shown.map((item, index) => {
        const Name = item.href !== undefined ? "a" : item.onClick ? "button" : "span";
        const pressable = Name !== "span";
        const grey = item.muted || (highlight !== undefined && item.label !== highlight);
        return (
          <li
            key={index}
            className={cn(
              "group/part relative grid min-h-15 grid-cols-[minmax(0,1fr)_minmax(5rem,auto)] content-center items-center gap-x-4 gap-y-1.5 py-2 text-base/6",
              // the lines hang on the rows: only what is inside the list knows its width
              "@xl:min-h-17 @xl:gap-x-6 @xl:border-t @xl:border-line @xl:last:border-b",
              opens
                ? "@xl:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_4rem_minmax(6rem,auto)_1.125rem]"
                : "@xl:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_4rem_minmax(6rem,auto)]",
            )}
          >
            <Name
              {...(item.href !== undefined ? { href: item.href } : pressable && { type: "button" as const })}
              onClick={item.onClick}
              className={cn(
                "min-w-0 text-start font-bold break-words",
                item.muted && "text-quiet",
                pressable && [
                  // 44 px by itself without moving the words, and its hit area is the whole row
                  "-my-2.5 min-h-target py-2.5",
                  "cursor-pointer outline-none after:absolute after:inset-0 after:rounded-control",
                  "focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink",
                ],
              )}
            >
              {item.label}
            </Name>
            <span className="text-end font-bold whitespace-nowrap @xl:order-3">{format(item.value)}</span>
            <svg aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full rtl:-scale-x-100 @xl:order-1">
              <rect width="100%" height="8" rx="4" className="fill-chart-grid" />
              {item.value > 0 && (
                <rect
                  data-part={item.label}
                  width={`${(item.value / largest) * 100}%`}
                  height="8"
                  rx="4"
                  className={cn(
                    "min-w-2 motion-safe:transition-[width] motion-safe:duration-figures motion-safe:ease-brand",
                    grey ? "fill-chart-rest" : "fill-chart-value",
                  )}
                />
              )}
            </svg>
            <span className="min-w-12 text-end text-[15px]/5 text-quiet @xl:order-2 @xl:text-base">
              {formatShare(whole > 0 ? item.value / whole : 0)}
            </span>
            {pressable && (
              <Icon name="right" size={18} className="hidden text-quiet group-hover/part:text-ink rtl:-scale-x-100 @xl:order-4 @xl:block" />
            )}
          </li>
        );
      })}
    </ul>
  );
}
