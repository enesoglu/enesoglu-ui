import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Dot } from "../../ui/dot";
import { IconButton } from "../../ui/icon-button";
import { List, ListRow } from "../../ui/list";

/** Every row is one link. The state stands in the middle, on a phone under the title. */
function Receipts() {
  const toCheck = (
    <span className="flex items-center gap-2">
      <Dot /> 2 to check
    </span>
  );
  return (
    <List aria-label="Receipts">
      <ListRow href="#/data/list" title="Example Market" description="19:12, 7 items" meta={toCheck} trailing="₺513.31" />
      <ListRow href="#/data/list" title="City Pharmacy" description="18:40, 2 items" trailing="₺186.00" />
      <ListRow href="#/data/list" title="Old Town Books" description="13:22, 1 item" trailing="₺110.50" />
    </List>
  );
}

/** The dot marks the row that is open beside the list. */
function Current() {
  const [open, setOpen] = useState("Pantry");
  return (
    <List aria-label="Categories" className="max-w-100">
      {["Pantry", "Dairy and eggs", "Bakery"].map((name) => (
        <ListRow key={name} title={name} current={open === name} onClick={() => setOpen(name)} />
      ))}
    </List>
  );
}

/** The actions are pressed by themselves, the rest of the row opens it. */
function WithActions() {
  const [names, setNames] = useState(["Invoice 2026-014.pdf", "Warranty of the washing machine, both pages.pdf"]);
  return (
    <List aria-label="Files">
      {names.map((name) => (
        <ListRow
          key={name}
          href="#/data/list"
          title={name}
          description="1.2 MB, added today"
          leading={<Icon name="file" className="text-quiet" />}
          actions={
            <IconButton size="small" aria-label={`Remove ${name}`} onClick={() => setNames(names.filter((other) => other !== name))}>
              <Icon name="trash" size={20} />
            </IconButton>
          }
        />
      ))}
    </List>
  );
}

/** Without a link or an action the rows are only read. */
function Plain() {
  return (
    <List aria-label="Rounds" className="max-w-100">
      <ListRow title="First round" trailing="120" />
      <ListRow title="Second round" trailing="85" />
    </List>
  );
}

function Disabled() {
  return (
    <List aria-label="Exports">
      <ListRow title="Export as PDF" description="Ready when every receipt has a total" onClick={() => {}} disabled />
    </List>
  );
}

export default {
  use: "Things of one kind to look through and open. For figures to compare in columns, use a table.",
  examples: { Receipts, Current, WithActions, Plain, Disabled },
  keys: [["Tab", "Goes to the next row, then to its actions"], ["Enter", "Opens the row"]],
  wide: true,
} satisfies Doc;
