import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Alert } from "../../ui/alert";
import { Button } from "../../ui/button";

function Info() {
  return (
    <Alert title="Prices change on 1 January">
      Receipts you add before that keep the old prices.
    </Alert>
  );
}

/** The words say what is wrong; the colour only repeats it. */
function Problem() {
  return (
    <Alert kind="error" title="2 receipts were not saved" action={<Button kind="secondary" size="small">Try again</Button>}>
      The connection was lost while they were sent. They are still on this device.
    </Alert>
  );
}

function TitleOnly() {
  return <Alert title="You are offline. Changes are kept on this device." />;
}

/** A message that appears after an action is read out with `announce`. */
function Dismissed() {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert title="Import finished" announce onDismiss={() => setOpen(false)}>
      48 receipts were added. 2 were already here and were left out.
    </Alert>
  ) : (
    <Button kind="secondary" size="small" onClick={() => setOpen(true)}>
      Show it again
    </Button>
  );
}

function LongWords() {
  return (
    <Alert
      kind="error"
      title="Zusammenfassung-der-Haushaltsausgaben-November-2026-endgültig.pdf could not be read"
      onDismiss={() => {}}
      action={
        <Button kind="secondary" size="small">
          Choose another file
        </Button>
      }
    >
      The file has a password. Remove the password in the program that made it, save the file again and add it once
      more. Nothing else in your list was changed.
    </Alert>
  );
}

export default {
  use: "Something the reader should know about the page or a part of it. For one field, use its error; for one action, inline loading.",
  examples: { Info, Problem, TitleOnly, Dismissed, LongWords },
  keys: [["Enter or Space", "Presses the action or the cross"]],
  wide: true,
} satisfies Doc;
