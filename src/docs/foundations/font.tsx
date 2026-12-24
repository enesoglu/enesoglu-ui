import type { Doc } from "../../showcase/doc";

/** Headlines are 800, tight and in ink. */
function Headlines() {
  return (
    <div className="grid gap-4 font-extrabold tracking-[-0.03em]">
      <p className="text-6xl/none">2,840.95</p>
      <p className="text-3xl/8">This month</p>
      <p className="text-xl/6">New receipts</p>
    </div>
  );
}

/** Text is 400 with a line height of 1.4 and at most 65 characters. */
function Text() {
  return (
    <div className="grid max-w-[65ch] gap-4 text-base/[1.4]">
      <p>Seven receipts. One is not counted yet because it has no total.</p>
      <p className="font-medium">Labels are 500.</p>
      <p className="font-bold">Buttons and figures are 700.</p>
      <p className="text-sm text-quiet">Small secondary words are quiet: ğüşıöç ĞÜŞİÖÇ ₺€</p>
    </div>
  );
}

export default {
  use: "Onest, hosted by the app itself, in latin and latin-ext.",
  examples: { Headlines, Text },
  keys: [],
} satisfies Doc;
