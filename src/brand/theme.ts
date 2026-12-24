import { themeSpreads } from "./motion";

/**
 * enesoglu theme handling. Apps follow the device; the visitor's choice wins
 * and is remembered. The switch spreads the new theme from the dot.
 * System-owned: apps never edit this file.
 */

export type Theme = "light" | "dark";

/** localStorage key for the visitor's stored choice. */
export const themeStorageKey = "enesoglu-theme";

/**
 * The script of `public/theme-init.js`, for a page that inlines it instead of
 * loading the file. It runs in `<head>` before any paint: the stored choice if
 * there is one, the device setting if not.
 */
export const noFlashThemeScript = `(function(){var t;try{t=localStorage.getItem("${themeStorageKey}")}catch{/* storage blocked */}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t})();`;

const darkDevice = "(prefers-color-scheme: dark)";

/** Set once the visitor chooses, so it holds even where storage is blocked. */
let chosen = false;

function storedTheme(): Theme | undefined {
  try {
    const stored = localStorage.getItem(themeStorageKey);
    return stored === "light" || stored === "dark" ? stored : undefined;
  } catch {
    return undefined;
  }
}

function deviceTheme(): Theme {
  return window.matchMedia?.(darkDevice).matches ? "dark" : "light";
}

/**
 * The theme on `<html>`. When the attribute is missing, the stored choice, and
 * without one the device setting.
 */
export function currentTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return storedTheme() ?? deviceTheme();
}

/**
 * Writes the theme on `<html>` if it is missing, then follows device changes
 * until the visitor has chosen. Returns the way to stop. The theme dot calls
 * this; an app without the dot can call it itself.
 */
export function followDeviceTheme(): () => void {
  const root = document.documentElement;
  root.dataset.theme = currentTheme();
  const device = window.matchMedia?.(darkDevice);
  const follow = () => {
    if (!chosen && storedTheme() === undefined) root.dataset.theme = deviceTheme();
  };
  device?.addEventListener("change", follow);
  return () => device?.removeEventListener("change", follow);
}

/**
 * Writes the theme on `<html>` and remembers it. Without an origin, without
 * View Transitions support, or with reduced motion, it is a plain switch:
 * colours still change, nothing moves.
 */
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  chosen = true;
  const apply = () => {
    root.dataset.theme = theme;
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch {
      /* the choice just is not remembered */
    }
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canSpread =
    origin !== undefined &&
    !reducedMotion &&
    typeof document.startViewTransition === "function";

  if (!canSpread) {
    apply();
    return;
  }

  const transition = document.startViewTransition(apply);
  transition.ready
    .then(() => {
      if (!origin) return;
      const { x, y } = origin;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: themeSpreads.duration,
          easing: themeSpreads.easing,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* the switch already happened */
    });
}

/** Switches to the other theme, spreading it from a point on the screen. */
export function toggleTheme(origin?: { x: number; y: number }) {
  setTheme(currentTheme() === "dark" ? "light" : "dark", origin);
}
