import type { Doc } from "../../showcase/doc";
import { Radio } from "../../ui/radio";

const plans = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

function Default() {
  return <Radio label="Plan" hint="You can change it later" options={plans} defaultValue="month" />;
}

function WithError() {
  return <Radio label="Next plan" required error="Pick one." options={plans} />;
}

function Disabled() {
  return (
    <Radio
      aria-label="Old plan"
      options={[plans[0], { value: "life", label: "For life, sold out", disabled: true }]}
      defaultValue="month"
    />
  );
}

export default {
  use: "One choice out of two to four, all of them in sight.",
  examples: { Default, WithError, Disabled },
  keys: [["Tab", "Goes to the group"], ["Arrow keys", "Pick the next or the previous choice"]],
} satisfies Doc;
