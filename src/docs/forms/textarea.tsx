import type { Doc } from "../../showcase/doc";
import { Textarea } from "../../ui/textarea";

function Default() {
  return <Textarea label="Note" placeholder="A short note" hint="Only you see it" className="max-w-100" />;
}

function WithError() {
  return <Textarea label="Note" required error="Write a note." className="max-w-100" />;
}

function Disabled() {
  return <Textarea label="Note" defaultValue="Closed in November." disabled className="max-w-100" />;
}

export default {
  use: "Text of more than one line.",
  examples: { Default, WithError, Disabled },
  keys: [["Tab", "Goes to the field"], ["Enter", "Starts a new line"]],
} satisfies Doc;
