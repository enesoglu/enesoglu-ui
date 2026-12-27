import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { IconButton } from "../../ui/icon-button";
import { Menu } from "../../ui/menu";

/** What belongs to one row sits behind its three dots. The action that cannot be taken back comes last. */
function Default() {
  return (
    <div className="flex min-h-row max-w-120 items-center justify-between gap-4 border-y border-line">
      <span className="font-bold">Example Market</span>
      <Menu
        align="end"
        trigger={
          <IconButton size="small" aria-label="Actions for Example Market">
            <Icon name="dots" />
          </IconButton>
        }
        items={[
          { label: "Edit", icon: "edit", shortcut: "E" },
          { label: "Copy total", icon: "copy" },
          { label: "Download photo", icon: "download", disabled: true },
          { type: "line" },
          { label: "Delete", icon: "trash", destructive: true },
        ]}
      />
    </div>
  );
}

/** The dot marks the one current choice, a check every setting that is on. */
function ChoicesAndSettings() {
  const [sort, setSort] = useState("date");
  const [tax, setTax] = useState(true);
  const [photos, setPhotos] = useState(false);
  return (
    <Menu
      trigger={
        <Button kind="secondary">
          View
          <Icon name="down" size={18} />
        </Button>
      }
      items={[
        {
          type: "choice",
          label: "Sort by",
          value: sort,
          onValueChange: setSort,
          options: [
            { value: "date", label: "Date" },
            { value: "store", label: "Store" },
            { value: "total", label: "Total" },
          ],
        },
        { type: "line" },
        { type: "check", label: "Show tax", checked: tax, onCheckedChange: setTax },
        { type: "check", label: "Show photos", checked: photos, onCheckedChange: setPhotos },
      ]}
    />
  );
}

/** Rows without an icon line up with those that have one. */
function WithSubmenu() {
  return (
    <Menu
      trigger={<Button kind="secondary">More</Button>}
      items={[
        { label: "Print", icon: "print", shortcut: "Ctrl P" },
        {
          type: "more",
          label: "Export",
          icon: "download",
          items: [{ label: "PDF" }, { label: "CSV" }, { label: "Photos in one folder" }],
        },
        {
          type: "group",
          label: "Help",
          items: [
            { label: "Read the guide", href: "https://enesoglu.com/projects" },
            { label: "A name that is so long that it needs a second line in the list" },
          ],
        },
      ]}
    />
  );
}

export default {
  use: "Actions that would crowd the screen if each had its own button. To fill in a value, use select.",
  examples: { Default, ChoicesAndSettings, WithSubmenu },
  keys: [
    ["Enter, Space or Down arrow", "Opens it at the first row"],
    ["Arrow keys", "Walk the rows; right and left open and close a submenu"],
    ["Home and End", "Go to the first and last row"],
    ["Letters", "Jump to a row"],
    ["Enter or Space", "Does it"],
    ["Escape", "Closes one level and returns to the button"],
  ],
} satisfies Doc;
