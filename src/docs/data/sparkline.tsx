import type { Doc } from "../../showcase/doc";
import { List, ListRow } from "../../ui/list";
import { Sparkline } from "../../ui/sparkline";

function Default() {
  return <Sparkline label="Price since June, from ₺98.00 to ₺119.50" values={[98, 98, 104, 109.5, 107, 115, 119.5]} />;
}

/** In a row the figure stands beside it. */
function InRows() {
  const products = [
    { name: "Süt, 1 l", price: "₺34.90", values: [28, 29.5, 29.5, 31, 32.5, 34.9], words: "Rose from ₺28.00 to ₺34.90" },
    { name: "Muz, ithal", price: "₺114.90", values: [120, 131, 126, 119.9, 109, 114.9], words: "Between ₺109.00 and ₺131.00, now ₺114.90" },
    { name: "Maden suyu, 200 ml", price: "₺12.75", values: [12.75, 12.75, 12.75], words: "Always ₺12.75" },
  ];
  return (
    <List aria-label="Prices">
      {products.map((product) => (
        <ListRow key={product.name} title={product.name} meta={<Sparkline label={product.words} values={product.values} />} trailing={product.price} />
      ))}
    </List>
  );
}

/** Values that are all the same are a level line, one value is a dot. */
function FewValues() {
  return (
    <div className="flex flex-wrap gap-10">
      <Sparkline label="Always 7" values={[7, 7, 7, 7]} />
      <Sparkline label="Once, 7" values={[7]} />
    </div>
  );
}

/** It takes the size of its place. */
function Large() {
  return <Sparkline label="Players in the last ten days, 42 today" values={[12, 18, 15, 24, 22, 31, 28, 35, 33, 42]} className="h-16 w-full max-w-120" />;
}

export default {
  use: "The shape of a few values beside their figure. For values to read one by one, use the line chart.",
  examples: { Default, InRows, FewValues, Large },
  keys: [],
} satisfies Doc;
