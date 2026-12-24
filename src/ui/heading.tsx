import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * Headlines in Onest 800, tight, in sentence case. The level says where a
 * heading stands in the page, the size how large it is drawn: choose the
 * level for the outline and the size for the eye. Long words break instead
 * of leaving the page.
 */

export type HeadingSize = "display" | "title" | "large" | "medium" | "small";

export interface HeadingProps extends ComponentProps<"h2"> {
  /** Place in the outline of the page, 1 to 6. One 1 on a page. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Drawn size: `display` 44 to 112 px, `title` 36 to 56, `large` 28, `medium` 20, `small` 17. Follows the level when left out. */
  size?: HeadingSize;
}

const sizes: Record<HeadingSize, string> = {
  display: "text-[clamp(2.75rem,9vw,7rem)]/none tracking-[-0.03em]",
  title: "text-[clamp(2.25rem,6vw,3.5rem)]/[1.05] tracking-[-0.03em]",
  large: "text-[28px]/[1.15] tracking-[-0.03em]",
  medium: "text-xl/6 tracking-[-0.02em]",
  small: "text-[17px]/6 tracking-[-0.01em]",
};

const ofLevel: Record<NonNullable<HeadingProps["level"]>, HeadingSize> = {
  1: "title",
  2: "large",
  3: "medium",
  4: "small",
  5: "small",
  6: "small",
};

export function Heading({ level = 2, size = ofLevel[level], className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cn("font-extrabold text-balance wrap-anywhere text-ink", sizes[size], className)} {...rest} />;
}
