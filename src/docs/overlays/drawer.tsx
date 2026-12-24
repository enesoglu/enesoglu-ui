import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { Drawer, DrawerClose } from "../../ui/drawer";
import { Select } from "../../ui/select";

const stores = ["Example Market", "Corner Bakery", "Green Grocer", "Book House", "Hardware and Garden"];
const items = ["Milk", "Bread", "Eggs", "Olive oil", "Tomatoes", "Rice", "Tea", "Apples", "Cheese", "Soap", "Flour", "Butter", "Honey", "Lemons"];

/** The buttons stay in reach while the content scrolls. */
function Default() {
  return (
    <Drawer
      trigger={<Button kind="secondary">Filter</Button>}
      title="Filter"
      actions={
        <>
          <DrawerClose kind="primary">Show 24 receipts</DrawerClose>
          <DrawerClose kind="quiet">Reset</DrawerClose>
        </>
      }
    >
      <Select
        label="Period"
        defaultValue="month"
        options={[
          { value: "month", label: "This month" },
          { value: "year", label: "This year" },
        ]}
      />
      <fieldset className="mt-8">
        <legend className="mb-1 text-sm font-medium">Stores</legend>
        {stores.map((store) => (
          <Checkbox key={store} label={store} />
        ))}
      </fieldset>
    </Drawer>
  );
}

/** Details of a row, without leaving the list. The title and the cross stay while it scrolls. */
function LongContent() {
  return (
    <Drawer trigger={<Button kind="secondary">Show items</Button>} title="Example Market" description="14 November, 14 items">
      <ul className="-mt-6 divide-y divide-line">
        {items.map((item, index) => (
          <li key={item} className="flex min-h-row items-center justify-between gap-4 text-base">
            {item}
            <span className="font-bold tabular-nums">₺{(18.5 + index * 7.25).toFixed(2)}</span>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}

/** The other edge, 640 px wide. */
function StartAndWide() {
  return (
    <Drawer
      side="start"
      size="wide"
      trigger={<Button kind="secondary">Read the terms</Button>}
      title="Terms"
      actions={<DrawerClose>Done</DrawerClose>}
    >
      <p className="max-w-[65ch] text-base">
        The receipts are yours. They are kept until you delete them, and nobody else can read them.
      </p>
    </Drawer>
  );
}

export default {
  use: "Filters, or the details of a row, while the page stays where it is. On a phone, for a few settings, a sheet is closer to the thumb.",
  examples: { Default, LongContent, StartAndWide },
  keys: [
    ["Enter or Space", "Opens it"],
    ["Tab", "Stays inside"],
    ["Arrow keys, Page up and Page down", "Scroll long content"],
    ["Escape", "Closes it and returns to the button"],
  ],
} satisfies Doc;
