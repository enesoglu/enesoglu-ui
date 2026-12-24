import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * A square button for one icon, 52 px (60 px on phones), radius 14 px, the
 * same four weights as the button. The icon is 24 px and inherits the label
 * colour.
 */

import type { ButtonKind } from "./button";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual weight, as the button. */
  kind?: ButtonKind;
  children?: ReactNode;
}

const kinds: Record<ButtonKind, string> = {
  primary: "bg-accent text-on-accent focus-visible:outline-paper",
  secondary: "border-2 border-ink bg-paper text-ink focus-visible:outline-ink",
  quiet: "bg-transparent text-ink focus-visible:outline-ink",
  destructive: "border-2 border-error bg-paper text-error focus-visible:outline-ink",
};

export function IconButton({
  kind = "quiet",
  className,
  children,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex size-15 cursor-pointer items-center justify-center rounded-control md:size-13",
        "outline-none focus-visible:outline-3 focus-visible:outline-offset-2",
        "transition-transform duration-120 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.97]",
        "disabled:pointer-events-none disabled:opacity-40",
        kinds[kind],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
