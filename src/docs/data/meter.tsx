import type { Doc } from "../../showcase/doc";
import { Meter } from "../../ui/meter";

function Default() {
  return <Meter label="Reading allowance" value={42} max={500} valueText="42 of 500 pages" className="max-w-120" />;
}

/** From nothing over a little to full. A little is never invisible. */
function Levels() {
  return (
    <div className="grid max-w-120 gap-8">
      <Meter label="Trash" value={0} />
      <Meter label="Photos" value={0.4} valueText="Less than 1%" />
      <Meter label="Documents" value={100} />
    </div>
  );
}

/** Over the limit an alert and the words say it, not the colour alone. */
function Over() {
  return <Meter label="Storage" value={5.6} max={5} valueText="5.6 GB of 5 GB, 0.6 GB too much" className="max-w-120" />;
}

/** In a setting row the name already stands beside it. */
function LabelHidden() {
  return <Meter label="Reading allowance" labelHidden value={42} max={500} valueText="42 of 500 pages used" className="max-w-120" />;
}

export default {
  use: "How much of a limit is used. For work that is going on, use progress.",
  examples: { Default, Levels, Over, LabelHidden },
  keys: [],
} satisfies Doc;
