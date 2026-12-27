import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { DataTable, type DataTableColumn } from "../../ui/data-table";

interface Product {
  id: string;
  name: string;
  category: string | null;
  bought: number;
  price: number;
}

const products: Product[] = [
  { id: "milk", name: "Süt, 1 l", category: "Dairy and eggs", bought: 12, price: 34.9 },
  { id: "tuna", name: "Ton balığı, 3 × 75 g", category: "Pantry", bought: 6, price: 189.5 },
  { id: "bread", name: "Lavaş, tam buğday, 6 pieces", category: "Bakery", bought: 4, price: 119.5 },
  { id: "avocado", name: "Avokado", category: null, bought: 1, price: 56.95 },
];

const columns: DataTableColumn<Product>[] = [
  { key: "name", header: "Product", cell: (row) => row.name, sortBy: (row) => row.name },
  {
    key: "category",
    header: "Category",
    cell: (row) => row.category ?? <span className="text-quiet">No category</span>,
    sortBy: (row) => row.category,
  },
  { key: "bought", header: "Bought", cell: (row) => row.bought, sortBy: (row) => row.bought, numeric: true },
  { key: "price", header: "Last price", cell: (row) => `₺${row.price.toFixed(2)}`, sortBy: (row) => row.price, numeric: true, className: "font-bold" },
];

const common = { columns, rowKey: (row: Product) => row.id, rowName: (row: Product) => row.name, locale: "tr" };

/** Press a heading to sort by it, once more for the other direction. Rows without a value come last. */
function Sorted() {
  return <DataTable {...common} caption="Products" rows={products} defaultSort={{ column: "price", direction: "descending" }} />;
}

/** The whole row opens it; for the keyboard the name is a button. */
function Opens() {
  const [opened, setOpened] = useState<string>();
  return (
    <>
      <DataTable {...common} caption="Products to open" rows={products.slice(0, 3)} onRowClick={(row) => setOpened(row.name)} />
      <p role="status" className="mt-4 text-base text-quiet">
        {opened ? `Opened: ${opened}` : "Nothing opened yet"}
      </p>
    </>
  );
}

/** What can be done with the selected rows stands above them. */
function Selectable() {
  const [rows, setRows] = useState(products);
  const [selected, setSelected] = useState(["tuna"]);
  return (
    <DataTable
      {...common}
      caption="Products to sort out"
      captionHidden
      rows={rows}
      selectable
      selectedKeys={selected}
      onSelectedKeysChange={setSelected}
      selectionActions={(keys) => (
        <Button
          size="small"
          kind="destructive"
          onClick={() => {
            setRows(rows.filter((row) => !keys.includes(row.id)));
            setSelected([]);
          }}
        >
          <Icon name="trash" size={18} />
          Delete
        </Button>
      )}
    />
  );
}

/** Nothing there yet: flat bars hold the place of the rows. */
function Loading() {
  return <DataTable {...common} caption="Products on their way" rows={[]} loading />;
}

/** Fetching again keeps the rows; the dot hops in the sorted heading. */
function LoadingAgain() {
  return (
    <DataTable
      {...common}
      caption="Products sorted by the server"
      rows={products.slice(0, 2)}
      loading
      manualSort
      sort={{ column: "bought", direction: "descending" }}
    />
  );
}

function Empty() {
  return <DataTable {...common} caption="Products without a store" rows={[]} empty="Every product has a store." />;
}

function WithError() {
  return (
    <DataTable
      {...common}
      caption="Products that did not come"
      rows={[]}
      error={
        <>
          The products could not be loaded.
          <Button size="small" kind="secondary">
            Try again
          </Button>
        </>
      }
    />
  );
}

export default {
  use: "Many rows of the same facts, to sort, select and open. For a few fixed figures, use the plain table.",
  examples: { Sorted, Opens, Selectable, Loading, LoadingAgain, Empty, WithError },
  keys: [
    ["Tab", "Goes to the next heading, checkbox or row name"],
    ["Enter or Space on a heading", "Sorts by the column, then the other way round"],
    ["Space on a checkbox", "Selects the row, or all rows"],
    ["Enter on a name", "Opens the row"],
  ],
  wide: true,
} satisfies Doc;
