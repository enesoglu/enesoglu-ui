import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { SplitPane } from "../../ui/split-pane";

const code = `body {
  font-family: "Onest";
  color: #0E0E0E;
}`;

const print = (
  <div className="p-6">
    <p className="text-2xl/7 font-extrabold">Deniz Yıldırım</p>
    <p className="mt-2 text-base/5 text-quiet">Software engineer, Istanbul</p>
  </div>
);

/** The line between the panes is 1 px and grows to 2 px ink when it is pointed at or focused. */
function Default() {
  return (
    <div className="h-96 border-y border-line">
      <SplitPane labels={["Code", "Print"]} defaultSize={60}>
        <pre className="p-6 font-mono text-sm/5 break-words">{code}</pre>
        {print}
      </SplitPane>
    </div>
  );
}

/** The app stores the size it is told: the line stands where it was left. */
function Stored() {
  const [size, setSize] = useState(45);
  return (
    <div>
      <p role="status" className="hidden pb-3 text-base text-quiet md:block">
        The code pane is {Math.round(size)} percent of the row.
      </p>
      <div className="h-72 border-y border-line">
        <SplitPane labels={["Editor", "Theme"]} size={size} onResize={setSize}>
          <pre className="p-6 font-mono text-sm/5 break-words">{code}</pre>
          <p className="p-6 text-base/5 text-quiet">The theme pane shows the page as it prints.</p>
        </SplitPane>
      </div>
    </div>
  );
}

/** Enter folds the first pane away and brings it back where it was. */
function Folded() {
  return (
    <div className="h-64 border-y border-line">
      <SplitPane labels={["List", "Details"]} defaultSize={30} min={0}>
        <ul className="divide-y divide-line">
          <li className="px-6 py-3 text-base">Receipt 128</li>
          <li className="px-6 py-3 text-base">Receipt 127</li>
        </ul>
        <p className="p-6 text-base/5 text-quiet">The details of the picked receipt.</p>
      </SplitPane>
    </div>
  );
}

export default {
  use: "Two panes side by side on one screen: an editor and its print, a list and its details. On a phone they become tabs.",
  examples: { Default, Stored, Folded },
  keys: [
    ["Tab", "Reaches the line between the panes"],
    ["Arrow left / right", "Moves the line"],
    ["Home / End", "The smallest and the largest size"],
    ["Enter", "Folds the first pane away, and back"],
  ],
} satisfies Doc;
