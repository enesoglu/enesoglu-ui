import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { NumberField } from "../../ui/number-field";

function Default() {
  return <NumberField label="Guests" defaultValue={2} min={1} max={12} hint="At most 12" className="max-w-80" />;
}

/** The buttons turn off at the ends. */
function AtTheEnds() {
  return (
    <div className="grid max-w-80 gap-5">
      <NumberField label="Rooms" defaultValue={1} min={1} max={4} />
      <NumberField label="Nights" defaultValue={30} min={1} max={30} />
    </div>
  );
}

/** `locale` sets the separators: here a comma before the fraction. The form still gets 2.5. */
function AmountAndUnit() {
  const [weight, setWeight] = useState<number | null>(2.5);
  return (
    <div className="grid max-w-80 gap-5">
      <NumberField
        label="Ağırlık"
        locale="tr"
        value={weight}
        onValueChange={setWeight}
        min={0}
        step={0.5}
        format={{ minimumFractionDigits: 1 }}
        end={<span className="text-quiet">kg</span>}
        decrementLabel="Azalt"
        incrementLabel="Artır"
      />
      <NumberField
        label="Tutar"
        locale="tr"
        defaultValue={1249.9}
        min={0}
        step="any"
        format={{ style: "currency", currency: "TRY" }}
        buttons={false}
      />
    </div>
  );
}

function WithError() {
  return <NumberField label="Copies" required min={1} placeholder="0" error="Write how many copies you need." className="max-w-80" />;
}

function Disabled() {
  return (
    <div className="grid max-w-80 gap-5">
      <NumberField label="Seats" defaultValue={4} disabled />
      <NumberField label="Tables" defaultValue={2} readOnly hint="Set by the restaurant" />
    </div>
  );
}

export default {
  use: "A number that people count up or down, or an amount that has to be written the local way.",
  examples: { Default, AtTheEnds, AmountAndUnit, WithError, Disabled },
  keys: [
    ["Arrow up and down", "One step more or less"],
    ["Shift with an arrow", "Ten steps"],
    ["Alt with an arrow", "A tenth of a step"],
    ["Home and End", "The lowest and the highest number"],
  ],
} satisfies Doc;
