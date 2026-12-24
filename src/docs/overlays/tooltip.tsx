import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { IconButton } from "../../ui/icon-button";
import { InfoTip, Tooltip, TooltipGroup } from "../../ui/tooltip";

/** In a group, the first one waits a moment and its neighbours show at once. */
function Default() {
  return (
    <TooltipGroup>
      <div role="group" aria-label="Edit text" className="flex">
        <Tooltip content="Undo" shortcut="Ctrl Z">
          <IconButton aria-label="Undo">
            <Icon name="undo" />
          </IconButton>
        </Tooltip>
        <Tooltip content="Redo" shortcut="Ctrl Y">
          <IconButton aria-label="Redo">
            <Icon name="redo" />
          </IconButton>
        </Tooltip>
        <Tooltip content="Download as PDF">
          <IconButton aria-label="Download as PDF">
            <Icon name="download" />
          </IconButton>
        </Tooltip>
      </div>
    </TooltipGroup>
  );
}

/** For words that matter. It opens by hover, tap and Enter, and screen readers read it. */
function Info() {
  return (
    <p className="flex items-center text-base font-medium">
      Tax
      <InfoTip label="About tax">Read from the receipt. When the store does not print it, 20% is assumed.</InfoTip>
    </p>
  );
}

/** They turn to the other side when there is no room. */
function Sides() {
  return (
    <div className="flex">
      <Tooltip content="Up" side="top">
        <IconButton aria-label="Up">
          <Icon name="arrow-up" />
        </IconButton>
      </Tooltip>
      <Tooltip content="Down" side="bottom">
        <IconButton aria-label="Down">
          <Icon name="arrow-down" />
        </IconButton>
      </Tooltip>
      <Tooltip content="Next" side="inline-end">
        <IconButton aria-label="Next">
          <Icon name="arrow-right" />
        </IconButton>
      </Tooltip>
    </div>
  );
}

export default {
  use: "The name of an icon button for those who hover. For an explanation, use its info tip; for controls, a popover.",
  examples: { Default, Info, Sides },
  keys: [
    ["Tab", "Shows the tooltip of the focused button"],
    ["Enter or Space", "Opens an info tip"],
    ["Escape", "Hides it"],
  ],
} satisfies Doc;
