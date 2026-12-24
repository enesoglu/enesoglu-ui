import type { ReactNode } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";

/**
 * A status line: one icon plus words, 16 px regular. `ok` is a 12 px dot in
 * the app colour with ink words, `error` an alert in the error colour with
 * the words in the error colour too. Errors always come with an icon or
 * words, never colour alone. An error is announced when it appears.
 */

export type StatusKind = "ok" | "error";

export interface StatusProps {
  /** Which icon stands before the words. */
  kind: StatusKind;
  /** The words. */
  children: ReactNode;
  className?: string;
}

export function Status({ kind, children, className }: StatusProps) {
  return (
    <p
      role={kind === "error" ? "alert" : undefined}
      className={cn(
        "flex items-center gap-2.5 text-base/5",
        kind === "error" ? "text-error" : "text-ink",
        className,
      )}
    >
      {kind === "ok" ? (
        <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-accent-text" />
      ) : (
        <Icon name="alert" size={18} aria-hidden="true" />
      )}
      {children}
    </p>
  );
}
