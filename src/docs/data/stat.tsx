import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Stat } from "../../ui/stat";

const lira = (value: number) => `₺${value.toLocaleString("en", { minimumFractionDigits: 2 })}`;

/** The headline of a screen. Press the button: only the digits that change roll. */
function Display() {
  const [total, setTotal] = useState(2840.95);
  return (
    <>
      <Stat
        size="display"
        label="November 2026"
        value={total}
        format={lira}
        change={total - 3271.4}
        changeText={(change, amount) => `${amount} ${change > 0 ? "more" : "less"} than October`}
      />
      <Button size="small" kind="secondary" className="mt-6" onClick={() => setTotal((total * 100 + 11950) / 100)}>
        Add a receipt of ₺119.50
      </Button>
    </>
  );
}

/** An arrow and words say which way it went, never a colour. */
function Changes() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-8">
      <Stat label="Receipts" value={34} change={6} />
      <Stat label="Average" value={83.56} format={lira} change={-12.4} />
      <Stat label="Stores" value={7} change={0} />
    </div>
  );
}

/** The place is kept while the figure is on its way. */
function Loading() {
  return <Stat label="Receipts" value={null} loading />;
}

function Missing() {
  return <Stat label="Best score" value={null} />;
}

/** The words are yours, in any language and order. */
function OtherLanguage() {
  return (
    <Stat
      label="Toplam puan"
      value={12840}
      format={(value) => value.toLocaleString("tr")}
      change={420}
      changeText={(change, amount) => `Dünden ${amount} ${change > 0 ? "fazla" : "az"}`}
    />
  );
}

export default {
  use: "One figure that is worth its size. For several of equal weight, use the description list.",
  examples: { Display, Changes, Loading, Missing, OtherLanguage },
  keys: [],
  preview: () => <Stat label="November 2026" value={2840.95} format={lira} change={-430.45} />,
} satisfies Doc;
