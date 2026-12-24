import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { ErrorState } from "../../ui/error-state";

/** The button is busy while the promise is open. If this is still here after that, it says so. */
function Failure() {
  return (
    <ErrorState
      title="Receipts did not load"
      description="The connection was lost. Nothing you saved is gone."
      onRetry={() => new Promise((resolve) => setTimeout(resolve, 1500))}
    />
  );
}

/** Retrying that works: the content takes its place. */
function Recovering() {
  const [loaded, setLoaded] = useState(false);
  if (loaded) {
    return (
      <div className="flex min-h-row items-center justify-between gap-4 border-y border-line">
        Bakery
        <Button kind="secondary" size="small" onClick={() => setLoaded(false)}>
          Fail again
        </Button>
      </div>
    );
  }
  return (
    <ErrorState
      title="The list did not load"
      description="Our server did not answer."
      onRetry={() => new Promise((resolve) => setTimeout(resolve, 900)).then(() => setLoaded(true))}
    />
  );
}

function Retrying() {
  return <ErrorState title="Receipts did not load" retrying onRetry={() => {}} />;
}

/** The 404 page: the right part of the address is grey, the wrong part in ink. In an app, set `focusTitle`. */
function Missing() {
  return (
    <ErrorState
      kind="missing"
      size="page"
      level={2}
      site="enesoglu.com/"
      path="projcts"
      title="There is no page here"
      description="The address may have a typing error, or the page has moved."
      action={<Button>Go home</Button>}
      secondaryAction={<Button kind="quiet">See all projects</Button>}
    />
  );
}

export default {
  use: "Content could not be shown: loading failed, or the page does not exist. For one line inside a page that works, use an alert.",
  examples: { Failure, Recovering, Retrying, Missing },
  keys: [["Enter or Space", "Tries again"]],
} satisfies Doc;
