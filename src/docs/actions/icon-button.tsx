import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { IconButton } from "../../ui/icon-button";

/** The same four weights as the button. */
function Kinds() {
  return (
    <div className="flex flex-wrap gap-3">
      <IconButton kind="primary" aria-label="Add">
        <Icon name="plus" />
      </IconButton>
      <IconButton kind="secondary" aria-label="Edit">
        <Icon name="edit" />
      </IconButton>
      <IconButton kind="destructive" aria-label="Delete">
        <Icon name="trash" />
      </IconButton>
      <IconButton aria-label="More">
        <Icon name="dots" />
      </IconButton>
    </div>
  );
}

function Small() {
  return (
    <IconButton size="small" kind="secondary" aria-label="Copy">
      <Icon name="copy" size={20} />
    </IconButton>
  );
}

function Disabled() {
  return (
    <IconButton kind="secondary" disabled aria-label="Undo">
      <Icon name="undo" />
    </IconButton>
  );
}

export default {
  use: "An action that its icon explains alone. It always needs an aria-label.",
  examples: { Kinds, Small, Disabled },
  keys: [["Enter or Space", "Presses the button"]],
} satisfies Doc;
