import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { Sheet, SheetClose } from "../../ui/sheet";

/** On a phone, a swipe down closes it too. */
function Default() {
  return (
    <Sheet trigger={<Button kind="secondary">Filter</Button>} title="Filter" description="Narrow the list.">
      <Checkbox label="Only to check" className="w-full" />
      <SheetClose kind="primary">Apply</SheetClose>
      <SheetClose>Cancel</SheetClose>
    </Sheet>
  );
}

export default {
  use: "A few settings or actions at the thumb, mostly on phones.",
  examples: { Default },
  keys: [["Enter or Space", "Opens it"], ["Tab", "Stays inside"], ["Escape", "Closes it and returns to the button"]],
} satisfies Doc;
