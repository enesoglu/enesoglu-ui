"use client";

import type { ComponentProps } from "react";
import { disabledControl, focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { buttonKinds, type ButtonKind } from "./button";

/**
 * A square button for one icon, 52 px (60 px on phones) or 44 px when small,
 * radius 14 px, the same four weights as the button. The icon is 24 px and
 * inherits the label colour. It always needs an `aria-label`.
 */

export interface IconButtonProps extends ComponentProps<"button"> {
  /** Visual weight, as the button. */
  kind?: ButtonKind;
  /** `small` is 44 px, for a field, a toolbar or a row. */
  size?: "default" | "small";
}

export function IconButton({
  kind = "quiet",
  size = "default",
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control",
        size === "small" ? "size-target" : "size-control",
        "transition-transform duration-press ease-brand motion-safe:active:scale-[0.97]",
        focusRing,
        disabledControl,
        buttonKinds[kind],
        className,
      )}
      {...rest}
    />
  );
}
