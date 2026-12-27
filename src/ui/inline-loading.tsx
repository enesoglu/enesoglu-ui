"use client";

import { useState, type ComponentProps } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * One line that follows an action from start to end: the dot hops, then a
 * check or an alert takes its place and the words change. The sign keeps its
 * width, so the words never move sideways. Keep it on the page while `idle`,
 * where it is empty: screen readers only read changes of what was there.
 */

export type LoadingState = "idle" | "working" | "done" | "failed";

export interface InlineLoadingProps extends ComponentProps<"p"> {
  /** How far the action is. `idle` draws nothing and keeps the line's place. */
  state: LoadingState;
}

export function InlineLoading({ state, className, children, ...rest }: InlineLoadingProps) {
  // words rise when the state changes, not when the line first appears
  const [first, setFirst] = useState<LoadingState | undefined>(state);
  if (first !== undefined && first !== state) setFirst(undefined);

  return (
    <p
      role="status"
      className={cn("min-h-6 text-base/6", state === "failed" ? "text-error" : "text-ink", className)}
      {...rest}
    >
      {state !== "idle" && (
        <span
          key={state}
          className={cn(
            "flex items-start gap-2.5",
            first === undefined &&
              "transition-[opacity,translate] duration-row ease-brand motion-safe:starting:translate-y-1.5 motion-safe:starting:opacity-0",
          )}
        >
          <span className="flex h-6 w-4.5 shrink-0 items-center justify-center">
            {state === "working" && <Dot size={9} hop />}
            {state === "done" && <Icon name="check" size={18} aria-hidden="true" />}
            {state === "failed" && <Icon name="alert" size={18} aria-hidden="true" />}
          </span>
          <span className="min-w-0 wrap-anywhere">{children}</span>
        </span>
      )}
    </p>
  );
}
