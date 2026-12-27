"use client";

import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";
import { CloseButton } from "./close-button";

/**
 * A message in the page: over the content it is about, between two 2 px
 * lines. Information is ink; a problem has the error colour in its lines,
 * icon and title. There is no box and no tint. It stays until the reader
 * closes it or the reason is gone.
 */

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** `error` for something that went wrong or will. */
  kind?: "info" | "error";
  /** What happened, in a few words. */
  title: ReactNode;
  /** What it means and what to do. */
  children?: ReactNode;
  /** What to do about it: a small button or a link. */
  action?: ReactNode;
  /** Shows the closing cross. Take the alert off the page here. */
  onDismiss?: () => void;
  /** Name of the closing cross. */
  dismissLabel?: string;
  /** Reads the message when it appears after an action. Leave it off when the page opens with it. */
  announce?: boolean;
}

export function Alert({
  kind = "info",
  title,
  children,
  action,
  onDismiss,
  dismissLabel = "Close message",
  announce = false,
  className,
  ...rest
}: AlertProps) {
  const error = kind === "error";
  return (
    <div className={cn("flex gap-3 border-y-2 py-4", error ? "border-error" : "border-ink", className)} {...rest}>
      <Icon
        name={error ? "alert" : "info"}
        size={22}
        aria-hidden="true"
        className={cn("mt-2.5", error ? "text-error" : "text-ink")}
      />
      <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-6 gap-y-2">
        <div
          role={announce ? (error ? "alert" : "status") : undefined}
          className="min-w-0 flex-[1_1_16rem] py-2.5"
        >
          <p className={cn("text-[17px]/6 font-bold wrap-anywhere", error ? "text-error" : "text-ink")}>{title}</p>
          {children && <div className="mt-1 max-w-[65ch] text-base/6 text-ink">{children}</div>}
        </div>
        {action}
      </div>
      {onDismiss && <CloseButton aria-label={dismissLabel} onClick={onDismiss} />}
    </div>
  );
}
