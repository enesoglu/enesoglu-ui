import type { ComponentProps, CSSProperties } from "react";
import { press } from "../brand/motion";
import { cn } from "../lib/utils";

/**
 * The one primary button of a screen is the app colour with a white 700
 * label, radius 14 px, 52 px high (60 px on phones). Secondary is outlined,
 * quiet is plain text, destructive is outlined in the error colour. When
 * busy, the label gives way to the hopping dot: 500 ms a hop. A busy button
 * keeps its colour and keyboard focus and ignores presses.
 *
 * `type` defaults to `button`: pass `type="submit"` or `type="reset"` in a form.
 */

export type ButtonKind = "primary" | "secondary" | "quiet" | "destructive";

export interface ButtonProps extends ComponentProps<"button"> {
  /** Visual weight. One primary button per screen. */
  kind?: ButtonKind;
  /** Swaps the label for the hopping dot and blocks presses. */
  busy?: boolean;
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
  onClick,
  style,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      // not `disabled` while busy: that would dim it and drop keyboard focus
      disabled={disabled && !busy}
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      onClick={(event) => {
        // also stops a submit, including Enter in a field of the same form
        if (busy) {
          event.preventDefault();
          event.stopPropagation();
        } else onClick?.(event);
      }}
      className={cn(
        label,
        "inline-flex h-15 items-center justify-center gap-2 rounded-control px-6 md:h-13",
        kind !== "quiet" && "min-w-45",
        busy ? "cursor-default" : "cursor-pointer motion-safe:active:scale-(--press-scale)",
        "focus-visible:outline-3 focus-visible:outline-offset-2",
        "transition-transform",
        "disabled:pointer-events-none disabled:opacity-40",
        kinds[kind],
        className,
      )}
      style={
        {
          "--press-scale": press.scale,
          transitionDuration: `${press.duration}ms`,
          transitionTimingFunction: press.easing,
          ...style,
        } as CSSProperties
      }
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
