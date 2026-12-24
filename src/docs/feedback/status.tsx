import type { Doc } from "../../showcase/doc";
import { Status } from "../../ui/status";

function Kinds() {
  return (
    <div className="grid gap-4">
      <Status kind="ok">Reading the items</Status>
      <Status kind="error">2 errors</Status>
    </div>
  );
}

export default {
  use: "One line on how something stands. An error is read out when it appears.",
  examples: { Kinds },
  keys: [],
} satisfies Doc;
