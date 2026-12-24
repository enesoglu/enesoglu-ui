import NumberFlow from "@number-flow/react";
import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * A figure that rolls to its new value in 420 ms, because a total changed.
 * It stands still when the page opens and with reduced motion. Screen
 * readers get the finished number as text, never the rolling digits. Add
 * `tabular-nums` where several stand under each other.
 */

export interface RollingNumberProps extends Omit<ComponentProps<"span">, "children" | "prefix"> {
  /** The number. A change makes it roll, up or down as the value went. */
  value: number;
  /** How it is written: currency, decimals, percent. As in `Intl.NumberFormat`. */
  format?: Omit<Intl.NumberFormatOptions, "notation"> & { notation?: "standard" | "compact" };
  /** Language of the figures, such as `tr-TR`. Set it when the page is rendered on a server. */
  locale?: string;
  /** Drawn right before the number. */
  prefix?: string;
  /** Drawn right after the number, such as a unit. */
  suffix?: string;
  /** Off for a change nobody made, such as another month being opened. */
  animated?: boolean;
  /** Reads each new value out. Only for the one figure an action is about. */
  announce?: boolean;
}

const roll = { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" };
const fade = { duration: 220, easing: "ease-out" };

export function RollingNumber({
  value,
  format,
  locale,
  prefix = "",
  suffix = "",
  animated = true,
  announce = false,
  nonce,
  className,
  ...rest
}: RollingNumberProps) {
  const text = `${prefix}${new Intl.NumberFormat(locale, format).format(value)}${suffix}`;
  return (
    <span className={cn("relative inline-block font-bold whitespace-nowrap", className)} {...rest}>
      <NumberFlow
        aria-hidden="true"
        // measures itself alone; without it a change throws in jsdom, so in the tests of every app
        isolate
        value={value}
        format={format}
        locales={locale}
        prefix={prefix || undefined}
        suffix={suffix || undefined}
        animated={animated}
        transformTiming={roll}
        opacityTiming={fade}
        nonce={nonce}
      />
      <span role={announce ? "status" : undefined} className="sr-only">
        {text}
      </span>
    </span>
  );
}
