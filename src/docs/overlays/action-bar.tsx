import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { ActionBar } from "../../ui/action-bar";
import { Checkbox } from "../../ui/checkbox";

const stores = ["Example Market", "Corner Bakery", "Green Grocer", "Book House", "Hardware and Garden"];

/** Choose a row and the bar comes; let go of the last one and it leaves. */
function Default() {
  const [rows, setRows] = useState(stores);
  const [chosen, setChosen] = useState(["Corner Bakery"]);
  const clear = () => setChosen([]);
  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((name) => (
          <li key={name}>
            <Checkbox
              label={name}
              checked={chosen.includes(name)}
              onCheckedChange={(on) => setChosen(on ? [...chosen, name] : chosen.filter((other) => other !== name))}
              className="min-h-row"
            />
          </li>
        ))}
      </ul>
      <ActionBar
        count={chosen.length}
        onClear={clear}
        actions={[
          { label: "Move", icon: "folder", onSelect: clear },
          { label: "Export", icon: "download", onSelect: clear },
          {
            label: "Delete",
            icon: "trash",
            destructive: true,
            onSelect: () => {
              setRows(rows.filter((name) => !chosen.includes(name)));
              clear();
            },
          },
        ]}
      />
    </div>
  );
}

/** From the fifth action on, the rest goes behind More. */
function ManyActions() {
  const [count, setCount] = useState(1204);
  const act = () => {};
  return (
    <ActionBar
      count={count}
      countLabel={(chosen) => `${chosen.toLocaleString("en")} receipts`}
      onClear={() => setCount(0)}
      actions={[
        { label: "Move", icon: "folder", onSelect: act },
        { label: "Tag", icon: "tag", onSelect: act },
        { label: "Share", icon: "share", onSelect: act, disabled: true },
        { label: "Export", icon: "download", onSelect: act },
        { label: "Archive", icon: "archive", onSelect: act },
        { label: "Delete", icon: "trash", onSelect: act, destructive: true },
      ]}
    />
  );
}

export default {
  use: "The same action on several rows of a list. For one row, use a menu in that row.",
  examples: { Default, ManyActions },
  preview: ManyActions,
  wide: true,
  keys: [
    ["Tab", "Goes to the bar, once"],
    ["Left and Right arrow", "Walk its buttons"],
    ["Enter or Space", "Does it"],
    ["Escape", "Lets go of the choice and returns to the list"],
  ],
} satisfies Doc;
