import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Slider } from "../../ui/slider";

function Default() {
  return <Slider label="Volume" name="volume" defaultValue={40} className="max-w-sm" />;
}

/** A list of two numbers makes a range. The dots push each other when they meet. */
function Range() {
  const [price, setPrice] = useState<[number, number]>([200, 800]);
  return (
    <Slider
      label="Price"
      value={price}
      onValueChange={setPrice}
      max={1000}
      step={50}
      locale="en"
      format={{ style: "currency", currency: "TRY", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }}
      thumbLabels={["Lowest price", "Highest price"]}
      hint="A night, taxes included"
      className="max-w-sm"
    />
  );
}

/** `valueText` writes the value in words. */
function OwnWords() {
  return (
    <div className="grid max-w-sm gap-6">
      <Slider label="Margin" min={0} max={4} step={0.5} defaultValue={1.5} locale="tr" valueText={([value]) => `${value} cm`} />
      <Slider label="Seats together" defaultValue={[3, 3]} min={1} max={8} valueText={([from, to]) => (from === to ? `Exactly ${from}` : `${from} to ${to}`)} />
    </div>
  );
}

/** Without a label, the value stands beside the line. It needs an `aria-label`. */
function Bare() {
  return <Slider aria-label="Zoom" defaultValue={0.75} max={2} step={0.05} locale="en" format={{ style: "percent" }} className="max-w-sm" />;
}

function WithError() {
  return <Slider label="Logo size" defaultValue={38} error="Too big: the code cannot be scanned any more." className="max-w-sm" />;
}

function Disabled() {
  return <Slider label="Brightness" defaultValue={60} disabled hint="Follows the device" className="max-w-sm" />;
}

export default {
  use: "A value where the feel counts more than the exact number. For an exact one, use a number field.",
  examples: { Default, Range, OwnWords, Bare, WithError, Disabled },
  keys: [
    ["Arrow keys", "One step more or less"],
    ["Shift with an arrow, Page Up and Page Down", "Ten steps"],
    ["Home and End", "The lowest and the highest value"],
    ["Tab", "Goes to the other dot of a range"],
  ],
} satisfies Doc;
