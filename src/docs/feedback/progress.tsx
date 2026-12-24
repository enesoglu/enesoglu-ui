import type { Doc } from "../../showcase/doc";
import { Progress } from "../../ui/progress";

/** The words say the same as the bar. */
function Default() {
  return (
    <div className="grid max-w-120 gap-3">
      <p className="text-base font-bold">42 of 500 pages used</p>
      <Progress value={8.4} aria-label="Pages used" />
    </div>
  );
}

export default {
  use: "How far something is, when the end is known.",
  examples: { Default },
  keys: [],
} satisfies Doc;
