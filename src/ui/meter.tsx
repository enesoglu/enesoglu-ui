import { Meter as BaseMeter } from "@base-ui/react/meter";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";

/**
 * How much of a known amount is used: storage, a monthly allowance. An 8 px
 * bar like the progress bar, with its words above. Over the limit the bar is
 * full in the error colour and an alert stands before the amount. For work
 * that is going on, use Progress.
 */

export interface MeterProps
  extends Omit<ComponentProps<typeof BaseMeter.Root>, "children" | "className" | "render" | "format" | "locale" | "getAriaValueText" | "aria-valuetext"> {
  /** What is measured. */
  label: ReactNode;
  /** Keeps the label for screen readers only. */
  labelHidden?: boolean;
  /** How much there is. It may be more than `max`. */
  value: number;
  /** Where the bar starts. */
  min?: number;
  /** Where the bar is full. */
  max?: number;
  /** The amount in words: "42 of 500 pages". Defaults to the share in percent. */
  valueText?: string;
  className?: string;
}

export function Meter({ label, labelHidden = false, value, min = 0, max = 100, valueText, className, ...rest }: MeterProps) {
  const over = value > max;
  const text = valueText ?? `${Math.round(((value - min) / (max - min || 1)) * 100)}%`;
  return (
    <BaseMeter.Root
      value={Math.min(Math.max(value, min), max)}
      min={min}
      max={max}
      aria-valuetext={text}
      className={cn("w-full text-base/6", className)}
      {...rest}
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-6">
        <BaseMeter.Label className={labelHidden ? "sr-only" : "font-bold text-ink"}>{label}</BaseMeter.Label>
        {/* the bar says the amount to screen readers */}
        <span aria-hidden="true" className={cn("inline-flex items-center gap-2", over ? "font-medium text-error" : labelHidden ? "font-bold" : "text-quiet")}>
          {over && <Icon name="alert" size={18} />}
          {text}
        </span>
      </div>
      <BaseMeter.Track className="h-2 overflow-hidden rounded-full bg-line">
        <BaseMeter.Indicator
          className={cn(
            "h-full rounded-full transition-[width] duration-figures ease-brand motion-reduce:transition-none",
            // a little is still something: never thinner than a dot
            value > min && "min-w-2",
            over ? "bg-error" : "bg-accent-text",
          )}
        />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}
