import type { Doc } from "../../showcase/doc";
import { Select } from "../../ui/select";

const languages = [
  { value: "en", label: "English" },
  { value: "tr", label: "Türkçe" },
  { value: "de", label: "Deutsch" },
];

function Default() {
  return <Select label="Language" options={languages} defaultValue="en" hint="Of the receipts" className="max-w-80" />;
}

function Placeholder() {
  return <Select label="Second language" options={languages} placeholder="Choose" required className="max-w-80" />;
}

function WithError() {
  return <Select label="Reading language" options={languages} placeholder="Choose" error="Pick one." className="max-w-80" />;
}

function Disabled() {
  return <Select label="Fixed language" options={languages} defaultValue="tr" disabled className="max-w-80" />;
}

export default {
  use: "One choice out of five or more. For fewer, use radio.",
  examples: { Default, Placeholder, WithError, Disabled },
  keys: [["Enter, Space or arrows", "Opens the list"], ["Arrow keys", "Walk the choices"], ["Letters", "Jump to a choice"], ["Enter", "Picks it"], ["Escape", "Closes the list"]],
} satisfies Doc;
