/* A page for the tests only: overlays that open from one another. */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/app.css";
import { Button } from "../../src/ui/button";
import { ConfirmDialog } from "../../src/ui/confirm-dialog";
import { Dialog, DialogClose } from "../../src/ui/dialog";
import { Drawer } from "../../src/ui/drawer";
import { Menu } from "../../src/ui/menu";
import { Popover } from "../../src/ui/popover";
import { toast, Toaster } from "../../src/ui/toast";

function Confirm({ name }: { name: string }) {
  return (
    <ConfirmDialog
      trigger={<Button kind="destructive">Delete {name}</Button>}
      title={`Delete ${name}?`}
      confirmLabel="Delete"
      cancelLabel="Keep"
      destructive
      onConfirm={() => {}}
    />
  );
}

function Fixture() {
  const [picked, setPicked] = useState("");
  return (
    <main className="flex h-[300vh] flex-col items-start gap-4 p-5">
      <h1>Overlays fixture</h1>
      <p role="status">{picked}</p>
      <Dialog trigger={<Button>Open dialog</Button>} title="Dialog">
        <Menu trigger={<Button kind="secondary">Menu</Button>} items={[{ label: "Pick", onSelect: () => setPicked("Pick") }]} />
        <Button
          kind="secondary"
          onClick={() => toast.add({ title: "Saved", action: { label: "Undo", onClick: () => setPicked("Undone") } })}
        >
          Save
        </Button>
        <DialogClose>Close</DialogClose>
      </Dialog>
      <Drawer trigger={<Button>Open drawer</Button>} title="Drawer">
        <Confirm name="row" />
      </Drawer>
      <Popover trigger={<Button>Open popover</Button>} title="Popover">
        <Confirm name="note" />
      </Popover>
      <ConfirmDialog trigger={<Button>Ask</Button>} title="Send it?" confirmLabel="Send" onConfirm={() => {}} />
      <Toaster />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
