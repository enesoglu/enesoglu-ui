import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * Text tabs, 18 px: the current one is 800 `ink` and marked by a 9 px dot in
 * the app colour before its words; the others are 500 `quiet`. Arrow keys walk
 * the row.
 */

export interface TabItem {
  /** Tab words. */
  label: ReactNode;
  /** Panel that belongs to the tab. */
  content?: ReactNode;
  /** The value this tab stands for. */
  value: string;
}

export interface TabsProps {
  /** The tabs, in order. */
  items: TabItem[];
  /** Controlled tab. */
  value?: string;
  /** Starting tab. */
  defaultValue?: string;
  /** Called with the tab walked to. */
  onValueChange?: (value: string) => void;
  /** Tabs in a row, or stacked in a column. */
  orientation?: "horizontal" | "vertical";
  /** Name of the tab list for screen readers; give each list on a page its own. */
  "aria-label"?: string;
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  "aria-label": listLabel = "Tabs",
  className,
}: TabsProps) {
  const initial = defaultValue ?? items[0]?.value;
  return (
    <BaseTabs.Root
      value={value}
      defaultValue={initial}
      onValueChange={onValueChange}
      orientation={orientation}
      className={className}
    >
      <BaseTabs.List
        aria-label={listLabel}
        className={cn(
          "flex items-center",
          orientation === "vertical"
            ? "flex-col items-start"
            : "flex-wrap gap-7",
        )}
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            className={cn(
              "group flex min-h-11 min-w-11 cursor-pointer items-center gap-2 rounded-[0.875rem] text-lg/5 outline-none",
              "text-quiet font-medium focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink",
              "data-[active]:text-ink data-[active]:font-extrabold",
            )}
          >
            <span
              aria-hidden="true"
              className="hidden size-[9px] rounded-full bg-accent-text group-data-[active]:block"
            />
            {item.label}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
      {items
        .filter((item) => item.content !== undefined)
        .map((item) => (
          <BaseTabs.Panel key={item.value} value={item.value} className="mt-6">
            {item.content}
          </BaseTabs.Panel>
        ))}
    </BaseTabs.Root>
  );
}
