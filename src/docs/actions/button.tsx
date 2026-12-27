import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";

/** One primary button on a screen. Its label says what happens. What deletes has the trash icon: qr's own red is near the error colour. */
function Kinds() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button>Add receipt</Button>
      <Button kind="secondary">Cancel</Button>
      <Button kind="destructive">
        <Icon name="trash" size={20} />
        Delete
      </Button>
      <Button kind="quiet">Skip</Button>
    </div>
  );
}

/** 44 px, for a toolbar or a row. */
function Small() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button size="small" kind="secondary">
        Sign out
      </Button>
      <Button size="small" kind="quiet">
        <Icon name="plus" size={18} />
        Add a row
      </Button>
    </div>
  );
}

/** The dot hops, the button keeps its focus and ignores presses. */
function Busy() {
  return <Button busy>Save</Button>;
}

function Disabled() {
  return <Button disabled>Save</Button>;
}

export default {
  use: "Starts an action. For going somewhere, use a link.",
  examples: { Kinds, Small, Busy, Disabled },
  keys: [["Enter or Space", "Presses the button"]],
  preview: () => <Button>Add receipt</Button>,
} satisfies Doc;
