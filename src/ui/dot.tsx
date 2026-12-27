import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * The dot that marks what is current or going on, in the app colour. 9 px
 * before words, 12 px in a status line, 8 px inside a button. It only
 * decorates: the words or `aria-current` beside it carry the meaning.
 */

export interface DotProps extends Omit<ComponentProps<"span">, "children"> {
  /** Drawn size in pixels. */
  size?: number;
  /** Hops while something is going on; stands still with reduced motion. */
  hop?: boolean;
  /** `accent` is the app colour, `current` the colour of the words around it. */
  tone?: "accent" | "current";
}

export function Dot({ size = 9, hop = false, tone = "accent", className, style, ...rest }: DotProps) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, ...style }}
      className={cn(
        "inline-block shrink-0 rounded-full",
        tone === "accent" ? "bg-accent-text" : "bg-current",
        hop && "enesoglu-hop",
        className,
      )}
      {...rest}
    />
  );
}
