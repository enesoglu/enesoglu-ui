import type { Doc } from "../../showcase/doc";
import { ShareBar } from "../../ui/share-bar";

const lira = (value: number) => `₺${value.toFixed(2)}`;

const categories = [
  { label: "Pantry", value: 986.4 },
  { label: "Dairy and eggs", value: 612.3 },
  { label: "Fruit and vegetables", value: 428.15 },
  { label: "Household", value: 396.1 },
  { label: "Bakery", value: 231.5 },
];

/** Each row leads to what it is made of. */
function Default() {
  return (
    <ShareBar
      label="Spending by category"
      items={[...categories, { label: "No category", value: 186.5, muted: true }].map((item) => ({ ...item, href: "#/data/share-bar" }))}
      format={lira}
    />
  );
}

/** Many small parts are added up in the last row. */
function ManyParts() {
  const stores = ["Example Market", "Corner Shop", "City Pharmacy", "Old Town Books", "Bakery Lane", "Green Grocer", "Paper and Pen", "Fish Hall"];
  return <ShareBar label="Spending by store" items={stores.map((label, index) => ({ label, value: 900 / (index + 1) ** 1.4 }))} max={4} format={lira} />;
}

/** One part in the app colour when the others are only there to compare. */
function Highlight() {
  return <ShareBar label="Bakery among the categories" items={categories} highlight="Bakery" format={lira} />;
}

/** Shares of a whole that is larger than its parts, written the Turkish way. */
function LargerTotal() {
  return (
    <ShareBar
      label="Cevaplar"
      items={[{ label: "Doğru", value: 14 }, { label: "Yanlış", value: 3 }, { label: "Bildirilen", value: 0 }]}
      total={20}
      formatShare={(share) => `%${Math.round(share * 100)}`}
    />
  );
}

function Empty() {
  return <ShareBar label="Spending by category, no receipts" items={[]} empty="No receipts in this month." />;
}

export default {
  use: "Shows what a whole is made of, with names of any length. For amounts in an order, such as months, use the bar chart.",
  examples: { Default, ManyParts, Highlight, LargerTotal, Empty },
  keys: [["Tab", "Goes to the next row that leads somewhere"], ["Enter", "Opens the row"]],
  wide: true,
} satisfies Doc;
