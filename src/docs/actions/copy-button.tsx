import type { Doc } from "../../showcase/doc";
import { CopyButton } from "../../ui/copy-button";

/** As wide as its longest words, so nothing moves when they change. */
function Default() {
  return <CopyButton value="https://qr.enesoglu.com/k7f2" label="Copy link" copiedLabel="Link copied" />;
}

/** In a row the value stands beside it, so the icon is enough. The label is its name. */
function IconOnly() {
  return (
    <div className="flex min-h-row max-w-120 items-center justify-between gap-4 border-y border-line">
      <span className="min-w-0 truncate">qr.enesoglu.com/k7f2</span>
      <CopyButton iconOnly value="https://qr.enesoglu.com/k7f2" label="Copy link" copiedLabel="Link copied" />
    </div>
  );
}

/** The value can be made when the button is pressed. */
function MadeWhenPressed() {
  return (
    <CopyButton
      kind="quiet"
      label="Copy as table"
      value={async () => ["store\ttotal", "Greengrocer\t482", "Bakery\t120"].join("\n")}
    />
  );
}

/** The browser said no: the words stay for four seconds. */
function Refused() {
  return <CopyButton label="Copy key" value={() => Promise.reject(new Error("refused"))} />;
}

function Disabled() {
  return <CopyButton label="Copy link" value="" disabled />;
}

export default {
  use: "Copies a link, a key or a piece of code.",
  examples: { Default, IconOnly, MadeWhenPressed, Refused, Disabled },
  keys: [["Enter or Space", "Copies and keeps the focus"]],
} satisfies Doc;
