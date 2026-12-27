"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "../brand/icon";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { IconButton } from "./icon-button";

/**
 * Copies a value and says so in its own place: the icon turns into a check
 * and the words into "Copied" for two seconds. The button is as wide as its
 * longest words from the start, so nothing beside it moves. When the browser
 * refuses, it says that too, so nobody pastes the wrong thing.
 */

export interface CopyButtonProps extends Omit<ButtonProps, "value" | "children" | "busy" | "onCopy"> {
  /** What is copied: the text, or a function that makes it when the button is pressed. */
  value: string | (() => string | Promise<string>);
  /** Words of the button, or its name when only the icon is drawn. */
  label?: string;
  /** Words after it was copied. */
  copiedLabel?: string;
  /** Words when the browser did not allow it. */
  failedLabel?: string;
  /** Draws the icon alone, 44 px square, for a row or a corner. */
  iconOnly?: boolean;
  /** Called after the value was copied. */
  onCopied?: (value: string) => void;
}

type CopyState = "idle" | "copied" | "failed";

const icons: Record<CopyState, IconName> = { idle: "copy", copied: "check", failed: "alert" };

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Not copied",
  iconOnly = false,
  onCopied,
  onClick,
  kind = iconOnly ? "quiet" : "secondary",
  size = "small",
  ...rest
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    let next: CopyState = "copied";
    try {
      const text = typeof value === "function" ? await value() : value;
      // missing on a page without https
      await navigator.clipboard.writeText(text);
      onCopied?.(text);
    } catch {
      next = "failed";
    }
    setState(next);
    // a failure stays a little longer: it has to be read
    timer.current = setTimeout(() => setState("idle"), next === "copied" ? 2000 : 4000);
  }

  const words: Record<CopyState, string> = { idle: label, copied: copiedLabel, failed: failedLabel };
  const shared = {
    kind,
    size,
    onClick: (event: Parameters<NonNullable<ButtonProps["onClick"]>>[0]) => {
      onClick?.(event);
      if (!event.defaultPrevented) void copy();
    },
    ...rest,
  };
  const icon = <Icon key={state} name={icons[state]} size={18} className={state === "failed" ? "text-error" : undefined} />;

  return (
    <>
      {iconOnly ? (
        <IconButton aria-label={label} title={words[state]} {...shared}>
          {icon}
        </IconButton>
      ) : (
        <Button {...shared}>
          {icon}
          <span className="grid text-start">
            {(["idle", "copied", "failed"] as const).map((name) => (
              <span
                key={name}
                aria-hidden={name !== state || undefined}
                className={cn("[grid-area:1/1]", name !== state && "invisible")}
              >
                {words[name]}
              </span>
            ))}
          </span>
        </Button>
      )}
      <span role="status" className="sr-only">
        {state === "idle" ? "" : words[state]}
      </span>
    </>
  );
}
