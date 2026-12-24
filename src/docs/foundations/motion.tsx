import { useState } from "react";
import { figuresRoll, rowOpens } from "../../brand/motion";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Dot } from "../../ui/dot";

/** What is fixed stays still, the dot moves. With reduced motion only colours change. */
function DotCrosses() {
  const [on, setOn] = useState(false);
  return (
    <div className="grid max-w-80 gap-6">
      <span className="flex border-b border-line pb-4">
        <Dot
          size={24}
          className={`transition-transform duration-dot ease-brand motion-reduce:transition-none ${on ? "translate-x-66" : ""}`}
        />
      </span>
      <Button kind="secondary" onClick={() => setOn(!on)}>
        Move the dot
      </Button>
    </div>
  );
}

/** The presets of `motion.ts`, for the Web Animations API and for Motion. */
function Presets() {
  return (
    <p className="text-base">
      A row opens in {rowOpens.duration} ms, figures roll in {figuresRoll.duration} ms.
    </p>
  );
}

export default {
  use: "The times and easings for anything that moves as the answer to an action.",
  examples: { DotCrosses, Presets },
  keys: [["Enter or Space", "Moves the dot"]],
} satisfies Doc;
