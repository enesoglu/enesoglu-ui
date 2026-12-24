import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { RollingNumber } from "../../ui/rolling-number";

const lira = { style: "currency", currency: "TRY" } as const;

/** The total is the headline of the screen. It rolls when an item is added. */
function Total() {
  const [total, setTotal] = useState(1284.5);
  return (
    <div className="grid justify-items-start gap-6">
      <div>
        <p className="text-base text-quiet">December</p>
        <RollingNumber
          announce
          value={total}
          format={lira}
          locale="tr-TR"
          className="mt-1 text-[clamp(2.5rem,10vw,5rem)]/none tracking-[-0.03em]"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button kind="secondary" size="small" onClick={() => setTotal(total + 482.25)}>
          Add 482,25
        </Button>
        <Button kind="quiet" size="small" onClick={() => setTotal(1284.5)}>
          Undo
        </Button>
      </div>
    </div>
  );
}

/** Units, percent and short forms, all from `Intl.NumberFormat`. */
function Formats() {
  const [step, setStep] = useState(0);
  return (
    <div className="grid justify-items-start gap-5">
      <dl className="w-full max-w-120 divide-y divide-line border-y border-line">
        {[
          { name: "Items", value: 14 + step * 7 },
          { name: "Average distance", value: 4.2 + step * 1.35, suffix: " km", format: { maximumFractionDigits: 1 } },
          { name: "Budget used", value: 0.64 + step * 0.09, format: { style: "percent" as const } },
          { name: "Codes scanned", value: 12800 * (step + 1), format: { notation: "compact" as const } },
          { name: "Change", value: 120 - step * 210, format: { signDisplay: "always" as const } },
        ].map(({ name, ...figure }) => (
          <div key={name} className="flex min-h-row items-center justify-between gap-4">
            <dt>{name}</dt>
            <dd>
              <RollingNumber locale="en-GB" className="tabular-nums" {...figure} />
            </dd>
          </div>
        ))}
      </dl>
      <Button kind="secondary" size="small" onClick={() => setStep((step + 1) % 4)}>
        Next values
      </Button>
    </div>
  );
}

/** Another month is another figure, not a change of this one. */
function WithoutRolling() {
  const [month, setMonth] = useState(0);
  return (
    <div className="flex items-center gap-5">
      <RollingNumber animated={false} value={[1284, 960][month]} locale="en-GB" className="text-3xl" />
      <Button kind="quiet" size="small" onClick={() => setMonth(1 - month)}>
        {month === 0 ? "See November" : "See December"}
      </Button>
    </div>
  );
}

export default {
  use: "A total or a count that changes while someone looks at it. A figure that never changes is plain text.",
  examples: { Total, Formats, WithoutRolling },
  keys: [],
} satisfies Doc;
