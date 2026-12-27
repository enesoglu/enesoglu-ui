import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * A count beside a word: how many wait there. 24 px high, 700, in the app
 * colour when it asks for something, outlined when it only informs. Over
 * `max` it reads "99+", at zero it is not there.
 */

export interface BadgeProps extends Omit<ComponentProps<"span">, "children"> {
  /** How many. */
  count: number;
  /** The highest number written out. */
  max?: number;
  /** `accent` asks for something, `outline` only informs. */
  tone?: "accent" | "outline";
  /** Shows the zero as well. */
  showZero?: boolean;
  /** The count in words for screen readers: "11 to review". */
  label?: string;
}

export function Badge({ count, max = 99, tone = "accent", showZero = false, label, className, ...rest }: BadgeProps) {
  if (count <= 0 && !showZero) return null;
  const text = count > max ? `${max}+` : String(count);
  return (
    <span
      className={cn(
        "inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1.5 text-sm/none font-bold",
        tone === "accent" ? "bg-accent text-on-accent" : "border border-edge text-ink",
        className,
      )}
      {...rest}
    >
      {label ? (
        <>
          <span aria-hidden="true">{text}</span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        text
      )}
    </span>
  );
}
