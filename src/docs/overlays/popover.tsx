import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { Popover, PopoverClose } from "../../ui/popover";
import { TextField } from "../../ui/text-field";

/** Changes apply at once, so it needs no button to save. */
function Default() {
  const [shown, setShown] = useState({ store: true, items: true, tax: false });
  const box = (name: keyof typeof shown, label: string) => (
    <Checkbox label={label} checked={shown[name]} onCheckedChange={(on) => setShown({ ...shown, [name]: on })} />
  );
  return (
    <Popover
      trigger={
        <Button kind="secondary">
          <Icon name="columns" size={20} />
          Columns
        </Button>
      }
      title="Columns"
      className="w-64"
    >
      <div className="grid">
        {box("store", "Store")}
        {box("items", "Number of items")}
        {box("tax", "Tax")}
      </div>
    </Popover>
  );
}

/** Focus starts in the field. Enter saves and closes. */
function WithForm() {
  const [name, setName] = useState("Groceries");
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger={<Button kind="secondary">{name}</Button>}
      title="Rename category"
      className="w-80"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setName(String(new FormData(event.currentTarget).get("name")));
          setOpen(false);
        }}
      >
        <TextField label="Name" name="name" defaultValue={name} required autoComplete="off" />
        <div className="mt-5 flex gap-2">
          <Button type="submit" size="small">
            Rename
          </Button>
          <PopoverClose kind="quiet">Cancel</PopoverClose>
        </div>
      </form>
    </Popover>
  );
}

/** `closeLabel` adds a cross, for words that are read rather than used. */
function WithCross() {
  return (
    <Popover
      trigger={<Button kind="secondary">Why is it waiting?</Button>}
      title="The date is missing"
      description="The photo is cut off at the top. Add the date by hand, or take the photo again."
      closeLabel="Close"
      className="w-80"
    />
  );
}

/** It opens where it is asked to, and turns when there is no room. */
function Sides() {
  return (
    <div className="flex flex-wrap gap-3">
      {(["top", "inline-end", "bottom", "inline-start"] as const).map((side) => (
        <Popover
          key={side}
          side={side}
          align="center"
          aria-label={`Example at ${side}`}
          trigger={
            <Button kind="secondary" size="small">
              {side}
            </Button>
          }
        >
          Opens at {side}.
        </Popover>
      ))}
    </div>
  );
}

export default {
  use: "A few controls or words that belong to one button. For a list of actions, use a menu; for a question, a confirm dialog.",
  examples: { Default, WithForm, WithCross, Sides },
  keys: [
    ["Enter or Space", "Opens it and moves inside"],
    ["Tab", "Walks its controls, then leaves and closes it"],
    ["Escape", "Closes it and returns to the button"],
  ],
} satisfies Doc;
