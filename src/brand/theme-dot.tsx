import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/utils";
import { currentTheme, followDeviceTheme, setTheme } from "./theme";

/**
 * The theme switch: a plain dot. Pressing it spreads the new theme from the
 * dot with View Transitions, 520 ms; without support, or with reduced
 * motion, it is a plain switch and only the colours change.
 * System-owned: apps never edit this file.
 */

export interface ThemeDotProps extends ComponentProps<"button"> {
  /** Drawn dot size in pixels; the hit area is always at least 44 px. */
  size?: number;
}

function useTheme() {
  const [theme, setLocal] = useState(currentTheme);
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setLocal(currentTheme()));
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const stop = followDeviceTheme();
    return () => {
      stop();
      observer.disconnect();
    };
  }, []);
  return theme;
}

export function ThemeDot({ size = 18, className, onClick, ...rest }: ThemeDotProps) {
  const theme = useTheme();
  const dot = useRef<HTMLSpanElement>(null);
  return (
    <button
      type="button"
      aria-pressed={theme === "dark"}
      aria-label="Toggle dark theme"
      className={cn(
        "inline-flex size-11 cursor-pointer items-center justify-center rounded-full",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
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
  );
}
