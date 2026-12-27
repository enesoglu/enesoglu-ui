import type { Doc } from "../../showcase/doc";
import { Switch } from "../../ui/switch";

function Default() {
  return (
    <div className="grid gap-2">
      <Switch label="Suggest names and categories" defaultChecked />
      <Switch label="Only to check" />
    </div>
  );
}

function Disabled() {
  return <Switch label="Back up every night" defaultChecked disabled />;
}

export default {
  use: "A setting that works at once, without a save button.",
  examples: { Default, Disabled },
  keys: [["Space or Enter", "Switches"]],
} satisfies Doc;
