import type { Doc } from "../../showcase/doc";
import { Badge } from "../../ui/badge";

/** The app colour asks for something, the outline only informs. */
function Tones() {
  return (
    <div className="flex flex-wrap items-center gap-8 text-lg/6 font-medium">
      <span className="flex items-center gap-2">
        Review <Badge count={11} label="11 to review" />
      </span>
      <span className="flex items-center gap-2">
        Products <Badge count={46} tone="outline" />
      </span>
    </div>
  );
}

/** Over the highest number it reads 99+. Set `max` for another one. */
function Many() {
  return (
    <div className="flex items-center gap-3">
      <Badge count={1} />
      <Badge count={128} label="128 complaints" />
      <Badge count={1284} max={999} tone="outline" />
    </div>
  );
}

/** At zero there is no badge, unless the zero itself matters. */
function Zero() {
  return (
    <span className="flex items-center gap-2 text-lg/6 font-medium">
      Complaints <Badge count={0} tone="outline" showZero />
    </span>
  );
}

export default {
  use: "A count beside the word it belongs to. For words, use a tag.",
  examples: { Tones, Many, Zero },
  keys: [],
} satisfies Doc;
