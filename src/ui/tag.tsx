"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { CloseButton } from "./close-button";

/**
 * A short word that belongs to something: a label, a chosen filter. Outlined
 * in 1 px `edge`, 32 px high; with a cross to take it away it is 44 px, so
 * the cross can be pressed. Put several in `TagList`.
 */

export interface TagProps extends Omit<ComponentProps<"span">, "children"> {
  /** The words. */
  children: ReactNode;
  /** Shows the cross and is called when it is pressed. */
  onRemove?: () => void;
  /** Name of the cross; the words of the tag follow it. */
  removeLabel?: string;
  /** Dims the tag and its cross. */
  disabled?: boolean;
}

export function Tag({ children, onRemove, removeLabel = "Remove", disabled = false, className, ...rest }: TagProps) {
  const id = useId();
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center border border-edge font-medium text-ink",
        onRemove ? "min-h-target rounded-control ps-3.5 text-base/5" : "min-h-8 rounded-item px-2.5 py-1 text-[15px]/5",
        disabled && "opacity-40",
        className,
      )}
      {...rest}
    >
      <span id={`${id}-words`} className={cn("min-w-0 break-words", onRemove && "py-2")}>
        {children}
      </span>
      {onRemove && (
        <CloseButton
          id={`${id}-remove`}
          aria-label={removeLabel}
          aria-labelledby={`${id}-remove ${id}-words`}
          disabled={disabled}
          onClick={onRemove}
          // the border is part of the 44 px
          className="-my-px -me-px disabled:opacity-100!"
        />
      )}
    </span>
  );
}

export type TagListProps = ComponentProps<"div">;

export function TagList({ className, ...rest }: TagListProps) {
  return <div role="group" className={cn("flex flex-wrap items-center gap-2", className)} {...rest} />;
}
