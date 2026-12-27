import { ThemeDot } from "../../brand/theme-dot";
import type { Doc } from "../../showcase/doc";

/** Press it: the new theme spreads from the dot. */
function Sizes() {
  return (
    <div className="flex items-center gap-4">
      <ThemeDot size={16} aria-label="Toggle dark theme, small" />
      <ThemeDot size={22} aria-label="Toggle dark theme, large" />
    </div>
  );
}

export default {
  use: "The switch between light and dark, at the right of the header.",
  examples: { Sizes },
  keys: [["Enter or Space", "Changes the theme"]],
} satisfies Doc;
