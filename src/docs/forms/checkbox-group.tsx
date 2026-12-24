import type { Doc } from "../../showcase/doc";
import { CheckboxGroup } from "../../ui/checkbox-group";

const messages = [
  { value: "receipts", label: "New receipts" },
  { value: "budget", label: "Budget is nearly spent" },
  { value: "news", label: "News" },
];

function Default() {
  return <CheckboxGroup label="Send me a message about" hint="At most one a day" name="messages" options={messages} defaultValue={["budget"]} />;
}

/** The first row takes or drops all of them. It shows a dash while only some are taken. */
function SelectAll() {
  return (
    <CheckboxGroup
      label="Export"
      selectAll="Everything"
      options={[
        { value: "receipts", label: "Receipts", description: "214 photos and their text" },
        { value: "products", label: "Products", description: "1,830 rows" },
        { value: "stores", label: "Stores", description: "12 rows" },
      ]}
      defaultValue={["receipts", "stores"]}
      className="max-w-80"
    />
  );
}

function WithError() {
  return <CheckboxGroup label="Languages" required error="Pick at least one." options={[{ value: "en", label: "English" }, { value: "tr", label: "Türkçe" }]} className="max-w-80" />;
}

function Disabled() {
  return (
    <div className="grid gap-6">
      <CheckboxGroup label="Shared with" options={messages.slice(0, 2)} defaultValue={["receipts"]} disabled />
      <CheckboxGroup
        label="Formats"
        options={[
          { value: "pdf", label: "PDF" },
          { value: "word", label: "Word, not yet", disabled: true },
        ]}
        defaultValue={["pdf"]}
      />
    </div>
  );
}

export default {
  use: "Any number of choices out of two to about eight. For more, use a combobox with several values.",
  examples: { Default, SelectAll, WithError, Disabled },
  keys: [["Tab", "Goes to the next box"], ["Space", "Ticks or unticks it"]],
} satisfies Doc;
