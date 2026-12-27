import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Skeleton } from "../../ui/skeleton";

/** Rows of 56 px, as high as the rows that will come. */
function Rows() {
  return <Skeleton shape="rows" lines={4} label="Loading receipts" />;
}

function Text() {
  return <Skeleton lines={4} label="Loading the description" />;
}

function Table() {
  return <Skeleton shape="table" lines={3} columns={4} label="Loading expenses" />;
}

/** Give it the size of the picture. The second one says nothing and has no dot. */
function Block() {
  return (
    <div className="grid max-w-120 gap-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <Skeleton shape="block" className="h-44" label="Loading the receipt" />
      <Skeleton lines={5} dot={false} label="" />
    </div>
  );
}

/** Nothing jumps when the rows arrive. `aria-busy` belongs on the list's own box. */
function UntilItArrives() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="grid justify-items-start gap-5">
      <div aria-busy={loading} className="w-full">
        {loading ? (
          <Skeleton shape="rows" lines={3} label="Loading stores" />
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {[
              ["Greengrocer", "482 TL"],
              ["Bakery", "120 TL"],
              ["Pharmacy", "96 TL"],
            ].map(([name, total]) => (
              <li key={name} className="flex min-h-row items-center justify-between gap-4">
                {name}
                <span className="font-bold">{total}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button kind="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? "Show the rows" : "Load again"}
      </Button>
    </div>
  );
}

export default {
  use: "Content is loading and its layout is known. For a wait under a second, show nothing.",
  examples: { Rows, Text, Table, Block, UntilItArrives },
  keys: [],
} satisfies Doc;
