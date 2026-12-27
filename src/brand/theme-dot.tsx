"use client";

import { useRef, useSyncExternalStore, type ComponentProps } from "react";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Tooltip } from "../ui/tooltip";
import { currentTheme, followDeviceTheme, setTheme } from "./theme";

/**
 * The theme switch: a plain dot. Pressing it spreads the new theme from the
 * dot with View Transitions, 520 ms; without support, or with reduced
 * motion, it is a plain switch and only the colours change. A tooltip says
 * what it does; it takes its words from `aria-label`.
 * System-owned: apps never edit this file.
 */

export interface ThemeDotProps extends ComponentProps<"button"> {
  /** Drawn dot size in pixels; the hit area is always at least 44 px. */
  size?: number;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const stop = followDeviceTheme();
  return () => {
    stop();
    observer.disconnect();
  };
}

/** The theme on `<html>`; a server cannot know it and draws the light one. */
const useTheme = () => useSyncExternalStore(subscribe, currentTheme, () => "light" as const);

export function ThemeDot({
  size = 18,
  className,
  onClick,
  "aria-label": label = "Toggle dark theme",
  ...rest
}: ThemeDotProps) {
  const theme = useTheme();
  const dot = useRef<HTMLSpanElement>(null);
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-pressed={theme === "dark"}
        aria-label={label}
        className={cn(
          "inline-flex size-11 cursor-pointer items-center justify-center rounded-full",
          focusRing,
          className,
        )}
        onClick={(event) => {
          const rect = dot.current?.getBoundingClientRect();
          setTheme(
            theme === "dark" ? "light" : "dark",
            rect === undefined ? undefined : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
          );
          onClick?.(event);
        }}
        {...rest}
      >
        <span
          ref={dot}
          aria-hidden="true"
          style={{ width: size, height: size }}
          className="block rounded-full bg-ink"
        />
      </button>
    </Tooltip>
  );
}
