"use client";

import type { ComponentProps } from "react";
import { disabledControl, focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * The one primary button of a screen is the app colour with a white 700
 * label, radius 14 px, 52 px high (60 px on phones). Secondary is outlined,
 * quiet is plain text, destructive is outlined in the error colour. The small
 * size is 44 px, for a toolbar or a table row, never for the primary action
 * of a screen. Under the pointer the primary one gets a little darker and the
 * others a light grey ground. When busy, the label gives way to the hopping dot: 500 ms a hop. A busy button
 * keeps its colour and keyboard focus and ignores presses.
 *
 * `type` defaults to `button`: pass `type="submit"` or `type="reset"` in a form.
 */

export type ButtonKind = "primary" | "secondary" | "quiet" | "destructive";

export interface ButtonProps extends ComponentProps<"button"> {
  /** Visual weight. One primary button per screen. */
  kind?: ButtonKind;
  /** `small` is 44 px high, for tight places. */
  size?: "default" | "small";
  /** Swaps the label for the hopping dot and blocks presses. */
  busy?: boolean;
}

/** The four weights, shared with the icon button. */
export const buttonKinds: Record<ButtonKind, string> = {
  primary: "bg-accent text-on-accent not-aria-busy:hover:bg-accent-hover",
  secondary: "border-2 border-ink bg-paper text-ink not-aria-busy:hover:bg-line/50",
  quiet: "bg-transparent text-ink not-aria-busy:hover:bg-line/50",
  destructive: "border-2 border-error bg-paper text-error not-aria-busy:hover:bg-line/50",
};

export function Button({
  kind = "primary",
  size = "default",
  busy = false,
  className,
  children,
  disabled,
  type = "button",
  onClick,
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
        "inline-flex items-center justify-center gap-2 rounded-control font-bold",
        size === "small" ? "h-target px-4 text-base" : "h-control px-6 text-[17px]",
        size === "default" && kind !== "quiet" && "min-w-45",
        busy ? "cursor-default" : "cursor-pointer motion-safe:active:scale-[0.97]",
        "transition-transform duration-press ease-brand",
        focusRing,
        disabledControl,
        buttonKinds[kind],
        className,
      )}
      {...rest}
    >
      {busy ? (
        <>
          <span className="sr-only">{children}</span>
          <Dot size={8} hop tone="current" />
        </>
      ) : (
        children
      )}
    </button>
  );
}
