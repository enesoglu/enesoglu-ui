import type { Doc } from "../../showcase/doc";
import { Checkbox } from "../../ui/checkbox";

function Default() {
  return (
    <div className="grid gap-1">
      <Checkbox label="Count this receipt" defaultChecked />
      <Checkbox label="Send me news" />
    </div>
  );
}

/** Without words it needs `aria-label`; it still takes 44 px. */
function WithoutWords() {
  return (
    <div className="flex">
      <Checkbox aria-label="Pick the row" />
    </div>
  );
}

function Disabled() {
  return <Checkbox label="Always counted" defaultChecked disabled />;
}

function WithError() {
  return <Checkbox label="I accept the terms" error="Accept the terms to go on." />;
}

export default {
  use: "Something to agree to, or several choices out of a list.",
  examples: { Default, WithoutWords, WithError, Disabled },
  keys: [["Space", "Checks or unchecks"]],
} satisfies Doc;
