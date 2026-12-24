import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Toolbar } from "../../ui/toolbar";

const actions = [
  { label: "Edit", icon: "edit" as const, onSelect: () => {} },
  { label: "Copy total", icon: "copy" as const, onSelect: () => {} },
  { label: "Download photo", icon: "download" as const, onSelect: () => {} },
  { label: "Print", icon: "print" as const, onSelect: () => {} },
  { label: "Delete", icon: "trash" as const, onSelect: () => {}, destructive: true },
];

/** One row of small actions; the arrow keys walk it and it is one tab stop. */
function Default() {
  const [done, setDone] = useState<string>();
  return (
    <div className="border-y border-line py-4">
      <Toolbar
        label="Actions for Example Market"
        items={actions.map((action) => ({ ...action, onSelect: () => setDone(action.label) }))}
      />
      <p role="status" className="mt-3 text-base text-quiet">
        {done ? `“${done}” was pressed.` : "Nothing pressed yet."}
      </p>
    </div>
  );
}

/** A row with an action that cannot be taken and one that cannot be undone. */
function OffAndDestructive() {
  return (
    <div className="border-y border-line py-4">
      <Toolbar
        label="Actions for a receipt"
        items={[
          { label: "Check", icon: "check", onSelect: () => {} },
          { label: "Copy total", icon: "copy", onSelect: () => {} },
          { label: "Print", icon: "print", disabled: true },
          { label: "Delete", icon: "trash", onSelect: () => {}, destructive: true },
        ]}
      />
    </div>
  );
}

/** What does not fit moves into the menu behind the three dots: narrow the window and watch. */
function Narrow() {
  return (
    <div className="max-w-64 border-y border-line py-4">
      <Toolbar
        label="Actions for a narrow row"
        moreLabel="More actions"
        items={actions.map((action) => ({ ...action, onSelect: () => {} }))}
      />
    </div>
  );
}

export default {
  use: "Small actions that belong to one thing: the row of a receipt, the head of a list.",
  examples: { Default, OffAndDestructive, Narrow },
  keys: [
    ["Tab", "Reaches the row once"],
    ["Arrow keys", "Walk the actions"],
    ["Home / End", "The first and the last action"],
    ["Enter", "Opens the three dots, then picks one"],
  ],
} satisfies Doc;
