import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { ConfirmDialog } from "../../ui/confirm-dialog";
import { IconButton } from "../../ui/icon-button";
import { Menu } from "../../ui/menu";

/** What deletes carries the trash icon, so it is not told by its red alone. */
const deleteLabel = (
  <>
    <Icon name="trash" size={20} />
    Delete
  </>
);

const wait = () => new Promise((done) => setTimeout(done, 1500));

/** The words say what is lost. The answers repeat the action, so the title need not be read twice. */
function Default() {
  return (
    <ConfirmDialog
      trigger={
        <Button kind="destructive">
          <Icon name="trash" size={20} />
          Delete receipt
        </Button>
      }
      title="Delete this receipt?"
      description="Example Market, 14 November, ₺513.31. The photo and its 7 items are deleted too."
      confirmLabel={deleteLabel}
      cancelLabel="Keep it"
      destructive
      onConfirm={wait}
    />
  );
}

/** Nothing is destroyed: the action is the primary button and has focus. */
function Harmless() {
  return (
    <ConfirmDialog
      trigger={<Button kind="secondary">Finish game</Button>}
      title="Finish the game?"
      description="Your 12 answers count. The other questions stay open."
      confirmLabel="Finish"
      cancelLabel="Keep playing"
      onConfirm={() => {}}
    />
  );
}

/** The window stays and the same button tries again. */
function Failing() {
  return (
    <ConfirmDialog
      trigger={<Button kind="secondary">Delete store</Button>}
      title="Delete this store?"
      description="Its receipts stay."
      confirmLabel={deleteLabel}
      destructive
      failedLabel="The store was not deleted. Check your connection and try again."
      onConfirm={() => wait().then(() => Promise.reject(new Error("offline")))}
    />
  );
}

/** A menu closes before the question opens, so the page keeps `open` itself. */
function FromMenu() {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Menu
        trigger={
          <IconButton kind="secondary" aria-label="Actions for the category Groceries">
            <Icon name="dots" />
          </IconButton>
        }
        items={[
          { label: "Rename", icon: "edit" },
          { label: "Delete", icon: "trash", destructive: true, onSelect: () => setAsking(true) },
        ]}
      />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title="Delete Groceries?"
        description="Its 48 items move to No category."
        confirmLabel={deleteLabel}
        destructive
        onConfirm={() => {}}
      />
    </>
  );
}

export default {
  use: "Before something is deleted or lost. When it can be undone, do it at once and offer that in a toast.",
  examples: { Default, Harmless, Failing, FromMenu },
  keys: [
    ["Enter or Space", "Opens it, and gives the focused answer"],
    ["Tab", "Goes between the answers"],
    ["Escape", "Means no, and returns to the button"],
  ],
} satisfies Doc;
