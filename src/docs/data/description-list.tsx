import type { Doc } from "../../showcase/doc";
import { DescriptionList } from "../../ui/description-list";

/** A missing value says so. A long one breaks and never pushes the page wide. */
function Rows() {
  return (
    <DescriptionList
      items={[
        { term: "Store", value: "Example Market" },
        { term: "Date", value: "Saturday 14 November 2026, 19:12" },
        { term: "Invoice number", value: "EXM2026000000184" },
        { term: "ETTN", value: "7f1c2a9e-04b1-4c53-9a77-2d8e6b1f0c3a" },
        { term: "Branch" },
      ]}
    />
  );
}

/** For long values: each one stands under its name. */
function Stacked() {
  return (
    <DescriptionList
      layout="stacked"
      items={[
        { term: "What went wrong", value: "The question asks for the capital, but the answer names the largest city." },
        { term: "Reported by", value: "Two players" },
        { term: "Answer" },
      ]}
    />
  );
}

/** The word for a missing value is yours. */
function OtherLanguage() {
  return <DescriptionList missing="Girilmemiş" items={[{ term: "Mağaza", value: "Örnek Market" }, { term: "Şube" }]} />;
}

export default {
  use: "The facts about one thing, each with its name. For many things with the same facts, use a table.",
  examples: { Rows, Stacked, OtherLanguage },
  keys: [],
} satisfies Doc;
