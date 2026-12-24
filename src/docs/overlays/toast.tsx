import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { toast, Toaster } from "../../ui/toast";

/** One Toaster stands at the root of the app; toast.add works from anywhere. */
function Default() {
  return (
    <>
      <Button kind="secondary" onClick={() => toast.add({ title: "Receipt saved" })}>
        Save
      </Button>
      <Toaster />
    </>
  );
}

/** What can be undone is done at once, without a question. It stays 10 seconds. */
function WithUndo() {
  return (
    <Button
      kind="secondary"
      onClick={() =>
        toast.add({
          title: "Receipt deleted",
          description: "Example Market, ₺513.31",
          action: { label: "Undo", onClick: () => toast.add({ title: "Receipt is back" }) },
        })
      }
    >
      Delete
    </Button>
  );
}

/** It says what to do and stays until it is closed. */
function WithError() {
  return (
    <Button
      kind="secondary"
      onClick={() =>
        toast.add({
          kind: "error",
          title: "The photo was not uploaded",
          description: "It is larger than 20 MB. Choose a smaller one.",
        })
      }
    >
      Upload
    </Button>
  );
}

/** One toast for the whole of a longer task. */
function Waiting() {
  return (
    <Button
      kind="secondary"
      onClick={() =>
        toast.promise(new Promise<number>((done) => setTimeout(() => done(24), 2500)), {
          busy: { title: "Exporting receipts" },
          ok: (count) => ({ title: `${count} receipts exported` }),
          error: { title: "The export failed", description: "Try again in a minute." },
        })
      }
    >
      Export
    </Button>
  );
}

export default {
  use: "A short answer to an action, without stopping anybody. What must be read or decided does not belong here: use a status line or a dialog.",
  examples: { Default, WithUndo, WithError, Waiting },
  keys: [
    ["F6", "Goes to the messages and back"],
    ["Tab", "Walks the messages and their buttons"],
    ["Escape", "Closes the focused message"],
  ],
} satisfies Doc;
