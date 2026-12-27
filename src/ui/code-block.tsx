import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { CopyButton } from "./copy-button";

/**
 * Code, a command or a log, between two 1 px lines and without a tint. Long
 * lines scroll sideways inside it, or wrap when asked; the copy button stays
 * where it is. `Code` is a word of code inside a sentence.
 */

export interface CodeBlockProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** The code as text. It is what is copied. */
  code: string;
  /** Name of the code for screen readers, such as "Install command". */
  label: string;
  /** Drawn over the code: a file name or a language. */
  title?: ReactNode;
  /** The same code with colours or marks from a highlighter. Without it, `code` is drawn. */
  children?: ReactNode;
  /** Breaks long lines instead of scrolling them: for logs and text. */
  wrap?: boolean;
  /** Lines before it scrolls downwards. */
  maxLines?: number;
  /** The lines above and below. Off where it already stands in a row with lines. */
  lines?: boolean;
  /** The copy button. */
  copy?: boolean;
  /** Name of the copy button. Give it the name of the code when a page has several. */
  copyLabel?: string;
  /** Said after it was copied. */
  copiedLabel?: string;
  /** Said when the browser did not allow it. */
  copyFailedLabel?: string;
}

export function CodeBlock({
  code,
  label,
  title,
  children,
  wrap = false,
  maxLines,
  lines = true,
  copy = true,
  copyLabel = `Copy ${label}`,
  copiedLabel,
  copyFailedLabel,
  className,
  ...rest
}: CodeBlockProps) {
  const button = copy && (
    <CopyButton iconOnly value={code} label={copyLabel} copiedLabel={copiedLabel} failedLabel={copyFailedLabel} />
  );
  return (
    <div className={cn("min-w-0 text-ink", lines && "border-y border-line", className)} {...rest}>
      {title && (
        <div className="flex min-h-target items-center justify-between gap-4 pt-1">
          <span className="min-w-0 text-base/6 font-bold wrap-anywhere">{title}</span>
          {button}
        </div>
      )}
      <div className="flex items-start gap-2 py-1.5">
        <pre
          // reached with Tab, so that it can be scrolled without a mouse
          tabIndex={0}
          role="group"
          aria-label={label}
          dir="ltr"
          style={maxLines ? ({ "--lines": maxLines } as CSSProperties) : undefined}
          className={cn(
            "min-w-0 flex-1 rounded-item py-2.5 font-mono text-sm/6",
            wrap ? "wrap-anywhere whitespace-pre-wrap" : "overflow-x-auto",
            // half a line more, to show that it goes on
            maxLines && "max-h-[calc((var(--lines)+0.5)*1.5rem+0.625rem)] overflow-y-auto",
            focusRing,
          )}
        >
          <code className="font-mono">{children ?? code}</code>
        </pre>
        {!title && button}
      </div>
    </div>
  );
}

export type CodeProps = ComponentProps<"code">;

export function Code({ className, ...rest }: CodeProps) {
  return (
    <code
      className={cn(
        "rounded-mark border border-line box-decoration-clone px-[0.35em] py-[0.05em] font-mono text-[0.875em] wrap-anywhere",
        className,
      )}
      {...rest}
    />
  );
}
