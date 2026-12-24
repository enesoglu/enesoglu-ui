import type { ComponentProps } from "react";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * Waiting, as enesoglu draws it: the dot hops. Small and default are the dot
 * alone, or before its words. Large is for a whole page or panel: the words
 * are a headline and the dot is their full stop. With reduced motion the dot
 * stands still, so the words are always drawn. Inside a pressed button, use
 * `busy` of the button instead.
 */

export interface SpinnerProps extends Omit<ComponentProps<"span">, "children"> {
  /** What is going on. Read to screen readers, also when it is not drawn. */
  label?: string;
  /** `small` is an 8 px dot, `default` 12 px, `large` a headline with the dot as its full stop. */
  size?: "small" | "default" | "large";
  /** Draws the words beside the dot. The large size always does. */
  showLabel?: boolean;
}

export function Spinner({
  label = "Loading",
  size = "default",
  showLabel = false,
  className,
  ...rest
}: SpinnerProps) {
  const large = size === "large";
  return (
    <span
      role="status"
      className={cn(
        large
          ? "inline-block text-[clamp(1.75rem,6vw,2.5rem)]/[1.15] font-extrabold tracking-[-0.03em] text-ink"
          : "inline-flex min-h-5 items-center gap-2.5 text-base/5 text-ink",
        className,
      )}
      {...rest}
    >
      {large ? (
        <>
          {label}
          {/* em, so the full stop and its hop grow with the words */}
          <Dot hop className="ms-[0.12em]" style={{ width: "0.2em", height: "0.2em" }} />
        </>
      ) : (
        <>
          <Dot hop size={size === "small" ? 8 : 12} />
          <span className={showLabel ? undefined : "motion-safe:sr-only"}>{label}</span>
        </>
      )}
    </span>
  );
}
