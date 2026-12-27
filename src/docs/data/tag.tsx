import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { Tag, TagList } from "../../ui/tag";

function Default() {
  return (
    <TagList aria-label="Labels">
      <Tag>Pantry</Tag>
      <Tag>Paid by card</Tag>
      <Tag>Warranty</Tag>
    </TagList>
  );
}

/** Chosen filters. The cross takes one away. */
function Removable() {
  const all = ["Example Market", "November 2026", "Without a category"];
  const [filters, setFilters] = useState(all);
  return (
    <TagList aria-label="Filters">
      {filters.map((filter) => (
        <Tag key={filter} onRemove={() => setFilters(filters.filter((other) => other !== filter))}>
          {filter}
        </Tag>
      ))}
      <Button size="small" kind="quiet" onClick={() => setFilters(filters.length > 0 ? [] : all)}>
        {filters.length > 0 ? "Clear all" : "Bring them back"}
      </Button>
    </TagList>
  );
}

/** Long words break inside the tag. */
function Long() {
  return (
    <div className="max-w-70">
      <Tag onRemove={() => {}}>Receipts of the kitchen renovation in the old flat</Tag>
    </div>
  );
}

function Disabled() {
  return (
    <Tag onRemove={() => {}} disabled>
      Fixed filter
    </Tag>
  );
}

export default {
  use: "A short word that belongs to something, or a filter that can be taken away. For a number, use a badge.",
  examples: { Default, Removable, Long, Disabled },
  keys: [["Enter or Space on the cross", "Takes the tag away"]],
} satisfies Doc;
