import type { Doc } from "../../showcase/doc";
import { CloseButton } from "../../ui/close-button";

/** Pass `aria-label` when more than one thing can be closed. */
function Default() {
  return <CloseButton aria-label="Close the message" />;
}

export default {
  use: "Closes the window, message or chip it stands in.",
  examples: { Default },
  keys: [["Enter or Space", "Closes"]],
} satisfies Doc;
