import type { ComponentProps } from "react";
import { cn } from "../lib/utils";
import "./prose.css";

/**
 * Words in Onest 400, at most 65 characters a line. `Text` is one paragraph
 * or a few words. `Prose` is for text that comes as plain HTML, such as an
 * article from Markdown: it draws every element inside that has no class of
 * its own, so components keep their own look between the paragraphs. Its look is in `prose.css`.
 */

export interface TextProps extends ComponentProps<"p"> {
  /** `small` is 14 px, `default` 16 px, `large` 18 px for the lines under a headline. */
  size?: "small" | "default" | "large";
  /** `quiet` for what is secondary, `error` only for errors. */
  tone?: "ink" | "quiet" | "error";
  /** 400, 500 for a label, 700 for a figure. */
  weight?: "regular" | "medium" | "bold";
  /** Figures of equal width, so amounts stand under each other. */
  numeric?: boolean;
  /** The element: `span` inside a sentence, `div` around blocks. */
  as?: "p" | "span" | "div" | "dt" | "dd" | "li" | "figcaption" | "time";
}

const sizes = { small: "text-sm/5", default: "text-base/6", large: "text-lg/7" };
const tones = { ink: "text-ink", quiet: "text-quiet", error: "text-error" };
const weights = { regular: "font-normal", medium: "font-medium", bold: "font-bold" };

export function Text({
  size = "default",
  tone = "ink",
  weight = "regular",
  numeric = false,
  as = "p",
  className,
  ...rest
}: TextProps) {
  // every element of `as` takes the same attributes; only the ref type differs
  const Tag = as as "p";
  return (
    <Tag
      className={cn(
        "max-w-[65ch] wrap-anywhere",
        sizes[size],
        tones[tone],
        weights[weight],
        numeric && "tabular-nums",
        className,
      )}
      {...rest}
    />
  );
}

export type ProseProps = ComponentProps<"div">;

export function Prose({ className, ...rest }: ProseProps) {
  return (
    <div
      className={cn("enesoglu-prose max-w-[65ch] text-[17px]/7 wrap-anywhere text-ink", className)}
      {...rest}
    />
  );
}
