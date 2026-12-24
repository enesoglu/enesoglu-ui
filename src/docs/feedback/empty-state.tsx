import { useState } from "react";
import { AppShape } from "../../brand/app-shape";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { EmptyState } from "../../ui/empty-state";
import { TextField } from "../../ui/text-field";

/** The first visit: say what will be here and offer the first step. */
function FirstRun() {
  return (
    <EmptyState
      mark={<AppShape app="receipt" height={44} className="text-accent-text" />}
      title="No receipts yet"
      description="Take a photo of a receipt and its items and total appear here."
      action={<Button>Add receipt</Button>}
      secondaryAction={<Button kind="quiet">Import a file</Button>}
    />
  );
}

/** Nothing matches: name what was searched for and offer the way back. `announce` reads it when it appears. */
function NoResults() {
  const [query, setQuery] = useState("olive oil");
  const stores = ["Bakery", "Greengrocer", "Pharmacy"].filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="grid gap-6">
      <TextField label="Search stores" value={query} onChange={(event) => setQuery(event.target.value)} />
      {stores.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {stores.map((name) => (
            <li key={name} className="flex min-h-row items-center">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          announce="status"
          title={`Nothing for “${query}”`}
          description="Check the spelling, or try a shorter word."
          action={
            <Button kind="secondary" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      )}
    </div>
  );
}

/** Say who can open it, not only that it is closed. */
function NoAccess() {
  return (
    <EmptyState
      title="This list is private"
      description="Ask its owner to share it with you, or open it with another account."
      action={<Button kind="secondary">Switch account</Button>}
    />
  );
}

/** Nothing to do about it: no button. */
function WordsOnly() {
  return <EmptyState title="All caught up" description="New reminders show up here on the day they are due." />;
}

/** The only thing on the page. */
function Page() {
  return (
    <EmptyState
      size="page"
      level={2}
      title="Make your first code"
      description="Type an address or a few words. The code is ready as you type."
      action={<Button>New code</Button>}
    />
  );
}

export default {
  use: "A list, a search or a page has nothing to show. It says why and offers the next step.",
  examples: { FirstRun, NoResults, NoAccess, WordsOnly, Page },
  keys: [],
} satisfies Doc;
