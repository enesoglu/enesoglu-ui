import type { Doc } from "../../showcase/doc";
import { Dot } from "../../ui/dot";

function BeforeWords() {
  return (
    <p className="flex items-center gap-2 text-lg font-extrabold">
      <Dot />
      Receipts
    </p>
  );
}

function Hopping() {
  return (
    <p className="flex items-center gap-2.5 text-base">
      <Dot size={12} hop />
      Reading the photo
    </p>
  );
}

export default {
  use: "Marks what is current or what is going on, always beside words.",
  examples: { BeforeWords, Hopping },
  keys: [],
} satisfies Doc;
