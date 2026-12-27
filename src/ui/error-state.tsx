"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { Button } from "./button";
import { EmptyState, type EmptyStateProps } from "./empty-state";

/**
 * What stands in the place of content that could not be shown. A `failure`
 * can be tried again: it has the alert icon and is read out when it appears.
 * `missing` is an address that leads nowhere: the part that is right keeps
 * the grey of the fixed part, the part that is wrong stands in ink.
 */

export interface ErrorStateProps extends Omit<EmptyStateProps, "action" | "announce" | "mark" | "titleRef"> {
  /** `failure` when loading failed, `missing` for a page that does not exist. */
  kind?: "failure" | "missing";
  /** For `missing`: the part of the address that is right, such as `enesoglu.com/`. */
  site?: string;
  /** For `missing`: the part of the address that leads nowhere. */
  path?: string;
  /** Tries again. While the promise it returns is open, the button is busy. */
  onRetry?: () => unknown;
  /** Keeps the button busy, when the caller knows better than the promise. */
  retrying?: boolean;
  /** Words of the button that tries again. */
  retryLabel?: string;
  /** What is said when trying again did not help. */
  stillFailing?: ReactNode;
  /** What to do instead of, or beside, trying again. */
  action?: ReactNode;
  /** Moves keyboard focus to the title, when this replaces the page the visitor was on. */
  focusTitle?: boolean;
}

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | undefined)?.then === "function";

export function ErrorState({
  kind = "failure",
  site,
  path,
  onRetry,
  retrying = false,
  retryLabel = "Try again",
  stillFailing = "That did not help. Wait a moment, then try once more.",
  action,
  secondaryAction,
  focusTitle = false,
  ...rest
}: ErrorStateProps) {
  const title = useRef<HTMLHeadingElement>(null);
  const [pending, setPending] = useState(false);
  const [failedAgain, setFailedAgain] = useState(false);
  const [wasRetrying, setWasRetrying] = useState(retrying);

  // the caller stopped retrying and this is still here
  if (retrying !== wasRetrying) {
    setWasRetrying(retrying);
    setFailedAgain(!retrying);
  }

  useEffect(() => {
    if (focusTitle) title.current?.focus();
  }, [focusTitle]);

  async function retry() {
    const result = onRetry?.();
    if (!isPromise(result)) return;
    setPending(true);
    setFailedAgain(false);
    try {
      await result;
    } catch {
      /* the caller knows why; here it only matters that it is still failing */
    }
    // when it did help, this is gone by now
    setPending(false);
    setFailedAgain(true);
  }

  const busy = pending || retrying;
  const failure = kind === "failure";
  return (
    <EmptyState
      titleRef={title}
      announce={failure && !focusTitle ? "alert" : undefined}
      mark={
        failure ? (
          <Icon name="alert" size={32} strokeWidth={3} className="text-error" aria-hidden="true" />
        ) : (
          (site || path) && (
            <p className="text-2xl/7 font-extrabold tracking-[-0.03em] wrap-anywhere">
              <span className="text-fixed">{site}</span>
              {path}
            </p>
          )
        )
      }
      action={
        onRetry ? (
          <>
            <Button busy={busy} onClick={retry}>
              {retryLabel}
            </Button>
            {action}
          </>
        ) : (
          action
        )
      }
      secondaryAction={
        onRetry ? (
          <>
            {secondaryAction}
            {/* always there, so that its words are read when they come */}
            <p role="status" className="basis-full text-base/6 text-ink empty:-mt-3">
              {failedAgain && !busy ? stillFailing : null}
            </p>
          </>
        ) : (
          secondaryAction
        )
      }
      {...rest}
    />
  );
}
