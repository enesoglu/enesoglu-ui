import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Accordion, Disclosure } from "../../ui/accordion";
import { Link } from "../../ui/link";

/** One row open at a time; the plus turns into a minus. */
function Default() {
  return (
    <Accordion
      defaultValue={0}
      items={[
        {
          label: "Where receipts are read",
          description: "Photos and their totals, one row per receipt.",
          content: (
            <p className="max-w-[65ch] text-base/7 text-quiet">
              Every photo is read again by hand before its total counts. A receipt that cannot be read
              is marked and waits at <Link href="#/layout/accordion">the review list</Link>.
            </p>
          ),
        },
        {
          label: "What the store list remembers",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">Store names, their addresses and the last total seen there.</p>,
        },
        {
          label: "Exporting the year",
          description: "Not yet ready; it comes with the first release.",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">One file per month, with every receipt behind a link.</p>,
        },
      ]}
    />
  );
}

/** Several rows open at once, and the open ones are held by the app. */
function Multiple() {
  const [open, setOpen] = useState<number[]>([0]);
  return (
    <Accordion
      multiple
      value={open}
      onValueChange={setOpen}
      items={[
        {
          label: "How a photo is checked",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">Two readings, one by the machine and one by hand; the hand wins.</p>,
        },
        {
          label: "How a store is named",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">The name on the paper, however it is spelled there.</p>,
        },
      ]}
    />
  );
}

/** The browser's find-in-page reaches words inside closed rows and opens the row that has them. */
function FindInPage() {
  return (
    <Accordion
      findInPage
      items={[
        {
          label: "What happens to the photo",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">The photo stays where it was taken from; only its words are kept.</p>,
        },
        {
          label: "What the count of a month is",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">The sum of every checked receipt, and nothing else.</p>,
        },
      ]}
    />
  );
}

/** A row that cannot be opened says why it cannot. */
function DisabledRow() {
  return (
    <Accordion
      items={[
        {
          label: "Sharing with a partner",
          content: <p className="max-w-[65ch] text-base/7 text-quiet">Nothing leaves the app without a partner account.</p>,
        },
        {
          label: "Reading in another language",
          description: "Comes with the Turkish release.",
          disabled: true,
          content: <p className="max-w-[65ch] text-base/7 text-quiet">Not yet.</p>,
        },
      ]}
    />
  );
}

/** A single row that opens in place. */
function Single() {
  return (
    <Disclosure label="Delete the year" description="Every receipt of the year, with its photo.">
      <p className="max-w-[65ch] text-base/7 text-quiet">
        This cannot be taken back. The receipts stay on the site they came from, so nothing is lost
        but the work of reading them again.
      </p>
    </Disclosure>
  );
}

export default {
  use: "Rows that open in place: questions, the parts of one setting, a long list cut into named parts.",
  examples: { Default, Multiple, FindInPage, DisabledRow, Single },
  keys: [
    ["Tab", "Goes to the next row"],
    ["Enter or Space", "Opens or closes the row"],
    ["Arrow down / up", "Walks the rows without moving the page"],
    ["Home / End", "The first and the last row"],
  ],
} satisfies Doc;
