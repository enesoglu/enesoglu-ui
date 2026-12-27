import { useEffect, useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { CommandMenu, type CommandGroup } from "../../ui/command-menu";

/** Press Ctrl K or ⌘ K, or the button. "new" finds Add receipt through its keywords. */
function Default() {
  const [last, setLast] = useState("");
  const pick = (name: string) => () => setLast(name);
  return (
    <>
      <CommandMenu
        trigger={
          <Button kind="secondary">
            <Icon name="search" size={20} />
            Search
          </Button>
        }
        groups={[
          {
            label: "Do",
            items: [
              { label: "Add receipt", keywords: "new upload photo", icon: "plus", shortcut: "N", onSelect: pick("Add receipt") },
              { label: "Export as CSV", keywords: "download excel", icon: "download", onSelect: pick("Export as CSV") },
              { label: "Undo", icon: "undo", shortcut: "Ctrl Z", disabled: true },
            ],
          },
          {
            label: "Go to",
            items: [
              { label: "Spending", description: "November, ₺2,840.95", icon: "chart", onSelect: pick("Spending") },
              { label: "Stores", icon: "store", onSelect: pick("Stores") },
              { label: "Settings", keywords: "theme language account", icon: "settings", onSelect: pick("Settings") },
              { label: "Popover page", icon: "right", href: "#/overlays/popover" },
            ],
          },
        ]}
      />
      <p role="status" className="mt-4 text-base text-quiet">
        {last && `Picked: ${last}`}
      </p>
    </>
  );
}

const receipts = ["Example Market, 14 November", "Example Market, 2 November", "Corner Bakery, 9 November", "Book House, 1 November"];

/** With `filter` off, the page searches and hands over what it found. */
function SearchOnServer() {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<CommandGroup[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      const items = receipts.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
      setFound(items.length > 0 ? [{ label: "Receipts", items: items.map((label) => ({ label, icon: "receipt" })) }] : []);
      setLoading(false);
    }, 900);
    return () => clearTimeout(timer);
  }, [query, loading]);
  return (
    <CommandMenu
      hotkey={null}
      label="Search receipts"
      placeholder="Store or date"
      trigger={<Button kind="secondary">Find a receipt</Button>}
      groups={found}
      filter={false}
      loading={loading}
      onQueryChange={(next) => {
        setQuery(next);
        setLoading(next !== "");
        if (!next) setFound([]);
      }}
      emptyLabel={(typed) => (typed ? `No receipt matches “${typed}”.` : "Type a store or a date.")}
    />
  );
}

export default {
  use: "The quick way through an app with many places and actions, for those who come back every day. Everything in it can also be reached without it.",
  examples: { Default, SearchOnServer },
  keys: [
    ["Ctrl K or ⌘ K", "Opens and closes it from anywhere"],
    ["Letters", "Search"],
    ["Up and Down arrow", "Walk what was found"],
    ["Enter", "Does it"],
    ["Escape", "Closes it and returns to where you were"],
  ],
} satisfies Doc;
