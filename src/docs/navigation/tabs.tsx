import type { Doc } from "../../showcase/doc";
import { Tabs } from "../../ui/tabs";

function Row() {
  return (
    <Tabs
      aria-label="Receipts"
      items={[
        { value: "open", label: "To check", content: "Two receipts wait for you." },
        { value: "done", label: "Done", content: "Five receipts are counted." },
      ]}
    />
  );
}

function Column() {
  return (
    <Tabs
      aria-label="Theme"
      orientation="vertical"
      items={[
        { value: "device", label: "Device" },
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]}
    />
  );
}

export default {
  use: "Parts of one screen that are never needed at the same time.",
  examples: { Row, Column },
  keys: [["Tab", "Goes to the current tab"], ["Arrow keys", "Walk the tabs"], ["Enter or Space", "Opens the tab"]],
} satisfies Doc;
