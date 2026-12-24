import type { Doc } from "../../showcase/doc";
import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeader, TableRow } from "../../ui/table";

const items = [
  { name: "Lavaş, tam buğday, 6 pieces", quantity: "1", each: "₺119.50", total: "₺119.50" },
  { name: "Yoğurt, yarım yağlı, 3 kg", quantity: "1", each: "₺199.50", total: "₺199.50" },
  { name: "Muz, ithal", quantity: "0.86 kg", each: "₺114.90", total: "₺98.81" },
];

/** Figures end at one edge; the total stands in the foot. On a phone the name stays while the figures scroll. */
function Receipt() {
  return (
    <Table caption="Items">
      <TableHead>
        <TableRow>
          <TableHeader pin>Item</TableHeader>
          <TableHeader numeric>Quantity</TableHeader>
          <TableHeader numeric>Price each</TableHeader>
          <TableHeader numeric>Total</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.name}>
            <TableHeader scope="row" pin>
              {item.name}
            </TableHeader>
            <TableCell numeric className="text-quiet">
              {item.quantity}
            </TableCell>
            <TableCell numeric className="text-quiet">
              {item.each}
            </TableCell>
            <TableCell numeric className="font-bold">
              {item.total}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableHeader scope="row" pin>
            Total
          </TableHeader>
          <TableCell numeric colSpan={3}>
            ₺417.81
          </TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  );
}

/** The caption can be for screen readers only, when a heading above already says it. */
function HiddenCaption() {
  return (
    <Table caption="Keys of the editor" captionHidden className="max-w-120">
      <TableHead>
        <TableRow>
          <TableHeader>Key</TableHeader>
          <TableHeader>What it does</TableHeader>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableHeader scope="row">Ctrl S</TableHeader>
          <TableCell>Saves the document</TableCell>
        </TableRow>
        <TableRow>
          <TableHeader scope="row">Ctrl B</TableHeader>
          <TableCell>Makes the chosen words bold</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

/** Wider than its place: it scrolls by itself, the page does not. */
function Wide() {
  const months = ["January", "February", "March", "April", "May", "June"];
  return (
    <Table caption="Spending by month" className="max-w-140">
      <TableHead>
        <TableRow>
          <TableHeader pin>Category</TableHeader>
          {months.map((month) => (
            <TableHeader key={month} numeric>
              {month}
            </TableHeader>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {["Pantry", "Bakery"].map((name, row) => (
          <TableRow key={name}>
            <TableHeader scope="row" pin>
              {name}
            </TableHeader>
            {months.map((month, column) => (
              <TableCell key={month} numeric>
                ₺{(940 - row * 610 + column * 37).toFixed(2)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default {
  use: "Facts to compare in columns. To sort or select the rows, use the data table.",
  examples: { Receipt, HiddenCaption, Wide },
  keys: [["Left and right arrow", "Scroll a table that is wider than its place, once it has focus"]],
  wide: true,
} satisfies Doc;
