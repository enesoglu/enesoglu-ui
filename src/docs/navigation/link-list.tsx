import type { Doc } from "../../showcase/doc";
import { LinkList } from "../../ui/link-list";

/** The dot appears at the end of the name that is pointed at or focused. */
function Rows() {
  return (
    <LinkList
      label="Contact"
      items={[
        { label: "E-mail", href: "mailto:hello@example.com", meta: "hello@example.com" },
        { label: "GitHub", href: "https://github.com", meta: "github.com", external: true },
        { label: "Curriculum vitae", href: "#/navigation/link-list", meta: "PDF, 120 kB" },
      ]}
    />
  );
}

/** For the end of a page. The current page keeps its dot. */
function Footer() {
  return (
    <LinkList
      layout="line"
      label="Footer"
      items={[
        { label: "Projects", href: "#/projects" },
        { label: "Designs", href: "#/designs" },
        { label: "About", href: "#/navigation/link-list", current: true },
        { label: "Source code", href: "https://github.com", external: true },
      ]}
    />
  );
}

/** On a phone the quiet words go under a long name. */
function LongNames() {
  return (
    <LinkList
      className="max-w-88"
      items={[
        { label: "How amounts and units are read from a receipt", href: "#/amounts", meta: "8 minutes" },
        { label: "Haushaltsausgabenzusammenfassungen vergleichen", href: "#/compare", meta: "3 minutes" },
      ]}
    />
  );
}

export default {
  use: "A short list of places: contact, a footer, related pages. For the sections of an app, use its navigation.",
  examples: { Rows, Footer, LongNames },
  keys: [
    ["Tab", "Goes to the next link"],
    ["Enter", "Opens it"],
  ],
} satisfies Doc;
