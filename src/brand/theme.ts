/**
 * enesoglu theme handling. Apps follow the device; the visitor's choice wins
 * and is remembered. The switch spreads the new theme from the dot.
 * System-owned: apps never edit this file.
 */

export type Theme = "light" | "dark";

/** localStorage key for the visitor's stored choice. */
export const themeStorageKey = "enesoglu-theme";

/**
 * Inline this in `<head>` before any paint so the first frame already has the
 * right theme: the stored choice if there is one, the device setting if not.
 */
export const noFlashThemeScript = `(function(){var t;try{t=localStorage.getItem("${themeStorageKey}")}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t})();`;

/** The theme the page is in right now. */
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/**
 * Writes the theme on `<html>` and remembers it. Without an origin, without
 * View Transitions support, or with reduced motion, it is a plain switch:
 * colours still change, nothing moves.
 */
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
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
          duration: 520,
          easing: "cubic-bezier(0.6, 0, 0.2, 1)",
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
