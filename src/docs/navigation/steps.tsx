import type { Doc } from "../../showcase/doc";
import { Steps } from "../../ui/steps";

/** The step it is on carries the dot and the bold words; what is done carries a check. */
function Default() {
  return (
    <Steps
      steps={[{ label: "Photo" }, { label: "Store" }, { label: "Total" }, { label: "Done" }]}
      current={1}
    />
  );
}

/** Near the end: three done, the last one open. */
function AlmostDone() {
  return (
    <Steps
      steps={[{ label: "Photo" }, { label: "Store" }, { label: "Total" }, { label: "Done" }]}
      current={3}
    />
  );
}

/** The step that failed shows the error icon and a word in the error colour. */
function Failed() {
  return (
    <Steps
      steps={[
        { label: "Photo" },
        { label: "Total", error: "Cannot be read" },
        { label: "Done" },
      ]}
      current={1}
    />
  );
}

/** A long task walks in a column, joined by 1 px lines. */
function AlongTheWay() {
  return (
    <Steps
      orientation="vertical"
      steps={[
        { label: "Account", },
        { label: "Address" },
        { label: "Payment", error: "Card declined" },
        { label: "Done" },
      ]}
      current={2}
    />
  );
}

export default {
  use: "The way through a task: adding a receipt, paying, one screen at a time.",
  examples: { Default, AlmostDone, Failed, AlongTheWay },
  keys: [],
} satisfies Doc;
