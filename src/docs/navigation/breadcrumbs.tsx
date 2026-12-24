import type { Doc } from "../../showcase/doc";
import { Breadcrumbs } from "../../ui/breadcrumbs";

/** The last crumb is the page itself: bold ink behind the dot. */
function Default() {
  return (
    <Breadcrumbs
      label="Store trail"
      items={[
        { label: "Settings", href: "#/settings" },
        { label: "Stores", href: "#/layout/breadcrumbs" },
        { label: "Example Market", current: true },
      ]}
    />
  );
}

/** A long trail keeps its first crumb and its last two; the middle opens from three dots. */
function Collapsed() {
  return (
    <Breadcrumbs
      label="Receipt trail"
      items={[
        { label: "Settings", href: "#/settings" },
        { label: "Stores", href: "#/layout/breadcrumbs" },
        { label: "Example Market", href: "#/layout/breadcrumbs" },
        { label: "March", href: "#/layout/breadcrumbs" },
        { label: "The corner shop", href: "#/layout/breadcrumbs" },
        { label: "Receipt 128", current: true },
      ]}
    />
  );
}

/** The trail of a router, drawn with its own link element. */
function WithARouter() {
  const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...rest} href={to} data-to={to} />
  );
  return (
    <Breadcrumbs
      label="Year trail"
      items={[
        { label: "Home", render: <RouterLink to="/" /> },
        { label: "Years", render: <RouterLink to="/years" /> },
        { label: "2026", current: true },
      ]}
    />
  );
}

/** Long names wrap instead of pushing the page wide. */
function LongNames() {
  return (
    <Breadcrumbs
      label="Long trail"
      items={[
        { label: "Haushaltsausgabenzusammenfassungen", href: "#/layout/breadcrumbs" },
        { label: "Example Market at the central station", href: "#/layout/breadcrumbs" },
        { label: "Monthly archive for the first quarter", href: "#/layout/breadcrumbs" },
        { label: "Receipt check for March 2026", current: true },
      ]}
    />
  );
}

export default {
  use: "The trail of pages above the current one, under the title of a page or above its rows.",
  examples: { Default, Collapsed, WithARouter, LongNames },
  keys: [
    ["Tab", "Goes to the next crumb"],
    ["Enter", "Opens the hidden crumbs, then picks one"],
  ],
} satisfies Doc;
