import type { Doc } from "../../showcase/doc";
import { Link } from "../../ui/link";
import { Separator } from "../../ui/separator";

/** Between two sections of a page. */
function BetweenSections() {
  return (
    <div className="max-w-[65ch]">
      <p className="pb-6 text-lg/7 text-quiet">
        Receipts older than three months are kept as they were read.
      </p>
      <Separator />
      <p className="pt-6 text-lg/7 text-quiet">
        <Link href="#/layout/separator">Read about stores</Link> to see how names are remembered.
      </p>
    </div>
  );
}

/** Between two things side by side; it stretches the height of the row. */
function BetweenPanes() {
  return (
    <div className="flex h-40 gap-6">
      <div className="flex-1 rounded-control border border-line p-4 text-base text-quiet">The code pane</div>
      <Separator orientation="vertical" />
      <div className="flex-1 rounded-control border border-line p-4 text-base text-quiet">The print pane</div>
    </div>
  );
}

/** Words above the line name the group under them. */
function Labelled() {
  return (
    <div className="max-w-[65ch]">
      <Separator label="Stores" />
      <ul className="divide-y divide-line text-lg/7">
        <li className="py-3">Example Market</li>
        <li className="py-3">The corner shop</li>
      </ul>
    </div>
  );
}

export default {
  use: "The line between groups: sections of a page, two panes side by side, or a group with a name.",
  examples: { BetweenSections, BetweenPanes, Labelled },
  keys: [],
} satisfies Doc;
