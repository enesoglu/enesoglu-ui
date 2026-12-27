import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Dialog, DialogClose } from "../../ui/dialog";

/** The buttons name the action, never "OK". */
function Default() {
  return (
    <Dialog
      trigger={<Button kind="secondary">Delete item</Button>}
      title="Delete this item?"
      description="This cannot be undone."
    >
      <DialogClose kind="destructive">
        <Icon name="trash" size={20} />
        Delete
      </DialogClose>
      <DialogClose>Cancel</DialogClose>
    </Dialog>
  );
}

export default {
  use: "A question that has to be answered before anything else.",
  examples: { Default },
  keys: [["Enter or Space", "Opens it"], ["Tab", "Stays inside"], ["Escape", "Closes it and returns to the button"]],
} satisfies Doc;
