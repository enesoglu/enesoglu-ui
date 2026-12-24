import type { Doc } from "../../showcase/doc";
import { Spinner } from "../../ui/spinner";

/** The dot alone. Its words are read to screen readers, and drawn when the device asks for reduced motion. */
function Default() {
  return <Spinner label="Loading receipts" />;
}

function WithWords() {
  return (
    <div className="grid justify-items-start gap-4">
      <Spinner label="Reading the photo" showLabel />
      <Spinner label="Saving" size="small" showLabel className="text-quiet" />
    </div>
  );
}

/** For a page or a panel with nothing else to show yet. The dot is the full stop. */
function Large() {
  return <Spinner label="Opening your receipts" size="large" />;
}

/** Where the value will be. */
function BesideValues() {
  return (
    <dl className="max-w-120 divide-y divide-line border-y border-line">
      <div className="flex min-h-row items-center justify-between gap-4">
        <dt>This month</dt>
        <dd className="font-bold">1.284,50 TL</dd>
      </div>
      <div className="flex min-h-row items-center justify-between gap-4">
        <dt>This year</dt>
        <dd>
          <Spinner label="Adding up the year" />
        </dd>
      </div>
    </dl>
  );
}

export default {
  use: "Something is loading and nobody knows how long it takes. When the end is known, use progress; when the layout is known, a skeleton.",
  examples: { Default, WithWords, Large, BesideValues },
  keys: [],
  preview: () => <Spinner label="Opening" size="large" />,
} satisfies Doc;
