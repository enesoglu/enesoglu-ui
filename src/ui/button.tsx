import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * The one primary button of a screen is the app colour with a white 700
 * label, radius 14 px, 52 px high (60 px on phones). Secondary is outlined,
 * quiet is plain text, destructive is outlined in the error colour. When
 * busy, the label gives way to the hopping dot: 500 ms a hop.
 */

export type ButtonKind = "primary" | "secondary" | "quiet" | "destructive";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight. One primary button per screen. */
  kind?: ButtonKind;
  /** Swaps the label for the hopping dot and blocks presses. */
  busy?: boolean;
  /** Let the label decide; the busy dot wins while busy. */
  children?: ReactNode;
}

const label = "text-[17px] font-bold";

const kinds: Record<ButtonKind, string> = {
  primary: "bg-accent text-on-accent focus-visible:outline-ink",
  secondary: "border-2 border-ink bg-paper text-ink focus-visible:outline-ink",
  quiet: "bg-transparent text-ink focus-visible:outline-ink",
  destructive: "border-2 border-error bg-paper text-error focus-visible:outline-ink",
};

export function Button({
  kind = "primary",
  busy = false,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(
        label,
        "inline-flex h-15 cursor-pointer items-center justify-center gap-2 rounded-control px-6 md:h-13",
        kind !== "quiet" && "min-w-45",
        "outline-none focus-visible:outline-3 focus-visible:outline-offset-2",
        "transition-transform duration-120 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.97]",
        "disabled:pointer-events-none disabled:opacity-40",
        kinds[kind],
        className,
      )}
      {...rest}
    >
      {busy ? (
        <>
          <span className="sr-only">{children}</span>
          <span aria-hidden="true" className="enesoglu-hop size-2 rounded-full bg-current" />
        </>
      ) : (
        children
      )}
    </button>
  );
}
