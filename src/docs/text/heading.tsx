import type { Doc } from "../../showcase/doc";
import { Heading } from "../../ui/heading";

function Sizes() {
  return (
    <div className="grid gap-6">
      <Heading level={2} size="display">
        1.284 TL
      </Heading>
      <Heading level={2} size="title">
        Spending in December
      </Heading>
      <Heading level={2} size="large">
        By store
      </Heading>
      <Heading level={2} size="medium">
        Greengrocer
      </Heading>
      <Heading level={2} size="small">
        Items on this receipt
      </Heading>
    </div>
  );
}

/** Without a size, a heading is as large as its level: 1 title, 2 large, 3 medium, the rest small. */
function ByLevel() {
  return (
    <div className="grid gap-3">
      <Heading level={2}>Settings</Heading>
      <Heading level={3}>Notifications</Heading>
      <Heading level={4}>Quiet hours</Heading>
    </div>
  );
}

/** Lines are kept even in length, and a word longer than the line breaks. */
function LongWords() {
  return (
    <div className="grid max-w-80 gap-6">
      <Heading level={2} size="title">
        Everything you bought this year
      </Heading>
      <Heading level={2} size="title">
        Haushaltsausgabenzusammenfassung
      </Heading>
    </div>
  );
}

export default {
  use: "Names a page or a part of it. The level is for the outline, the size for the eye.",
  examples: { Sizes, ByLevel, LongWords },
  keys: [],
  preview: () => <Heading size="title">By store</Heading>,
} satisfies Doc;
