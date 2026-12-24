import { AppHeader } from "../../brand/app-header";
import type { Doc } from "../../showcase/doc";

/** The current section has the dot; the others are links. */
function WithSections() {
  return (
    <div data-app="receipt">
      <AppHeader
        app="receipt"
        homeHref="#/"
        sections={[
          { label: "Receipts", current: true },
          { label: "Products", href: "#/brand/app-header" },
          { label: "Spending", href: "#/brand/app-header" },
        ]}
      />
    </div>
  );
}

export default {
  use: "The top of every app screen, once.",
  examples: { WithSections },
  keys: [["Tab", "Walks the mark, the sections, the theme dot and enesoglu"], ["Enter", "Follows the link"]],
  wide: true,
} satisfies Doc;
