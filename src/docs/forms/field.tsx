import { fieldBox } from "../../lib/styles";
import type { Doc } from "../../showcase/doc";
import { Field } from "../../ui/field";

/** Spread what it hands you on the control. */
function AroundAnInput() {
  return (
    <Field label="Amount" hint="In lira" className="max-w-80">
      {(control) => <input {...control} inputMode="decimal" className={`${fieldBox} h-control`} />}
    </Field>
  );
}

function WithError() {
  return (
    <Field label="Amount" required error="Write an amount." className="max-w-80">
      {(control) => <input {...control} required className={`${fieldBox} h-control`} />}
    </Field>
  );
}

export default {
  use: "Builds a labelled control that the library does not have yet.",
  examples: { AroundAnInput, WithError },
  keys: [["Tab", "Goes to the control"]],
} satisfies Doc;
