import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { SearchField } from "../../ui/search-field";

function Default() {
  return <SearchField aria-label="Search receipts" placeholder="Search receipts" className="max-w-80" />;
}

const stores = ["Migros", "Şok", "Carrefour", "File", "Bim", "Macrocenter"];

/** Filters while you type; the hint says how many are left. */
function WithResults() {
  const [query, setQuery] = useState("ma");
  const found = stores.filter((store) => store.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="grid max-w-80 gap-4">
      <SearchField
        label="Store"
        value={query}
        onValueChange={setQuery}
        hint={found.length === 1 ? "1 store" : `${found.length} stores`}
      />
      <ul className="divide-y divide-line border-y border-line empty:hidden">
        {found.map((store) => (
          <li key={store} className="flex min-h-row items-center">
            {store}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The dot hops in place of the magnifier, so nothing else moves. */
function Loading() {
  return <SearchField aria-label="Search products" defaultValue="olive oil" loading className="max-w-80" />;
}

function WithError() {
  return <SearchField label="Address" defaultValue="??" error="The search did not go through. Press Enter to try again." className="max-w-80" />;
}

function Disabled() {
  return <SearchField aria-label="Search archive" placeholder="The archive is empty" disabled className="max-w-80" />;
}

export default {
  use: "Finds something in a list, a page or an app.",
  examples: { Default, WithResults, Loading, WithError, Disabled },
  keys: [["Enter", "Searches"], ["Escape", "Empties the field"]],
} satisfies Doc;
