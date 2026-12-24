import type { Doc } from "../../showcase/doc";
import { NavList, type NavListGroup } from "../../ui/nav-list";

const receiptNav: NavListGroup[] = [
  {
    label: "Receipts",
    items: [
      { label: "To check", href: "#/layout/nav-list", icon: "receipt", count: 3, current: true },
      { label: "Done", href: "#/done", icon: "check", count: 41 },
      { label: "Stores", href: "#/stores", icon: "store" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Categories", href: "#/categories", icon: "tag" },
      { label: "Photos", href: "#/photos", icon: "image" },
    ],
  },
];

/** The current place is bold ink behind the dot; counts wait at the end of their row. */
function Default() {
  return (
    <div className="max-w-60">
      <NavList aria-label="receipt places" groups={receiptNav} />
    </div>
  );
}

/** Rows without icons, under quiet group names above a 1 px line. */
function WithoutIcons() {
  return (
    <div className="max-w-60">
      <NavList
        aria-label="rolla places"
        groups={[
          {
            label: "Game",
            items: [
              { label: "Questions", href: "#/questions", count: 214 },
              { label: "Complaints", href: "#/complaints", count: 2 },
              { label: "Members", href: "#/members" },
            ],
          },
          {
            label: "Site",
            items: [{ label: "Plates", href: "#/plates", current: true }],
          },
        ]}
      />
    </div>
  );
}

/** A group folds its rows away behind its plus. */
function Folded() {
  return (
    <div className="max-w-60">
      <NavList
        aria-label="folded places"
        groups={[
          {
            label: "Receipts",
            collapsible: true,
            items: [
              { label: "To check", href: "#/to-check", icon: "receipt", count: 3 },
              { label: "Archive", href: "#/archive", icon: "archive" },
            ],
          },
          {
            label: "Settings",
            collapsible: true,
            defaultOpen: false,
            items: [
              { label: "Categories", href: "#/categories", icon: "tag" },
              { label: "Photos", href: "#/photos", icon: "image" },
            ],
          },
        ]}
      />
    </div>
  );
}

/** The link of a router, in place of `<a>`. */
function WithARouter() {
  const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...rest} href={to} data-to={to} />
  );
  return (
    <div className="max-w-60">
      <NavList
        aria-label="router places"
        groups={[
          {
            items: [
              { label: "Years", render: <RouterLink to="/years" /> },
              { label: "2026", render: <RouterLink to="/years/2026" /> },
            ],
          },
        ]}
      />
    </div>
  );
}

export default {
  use: "The places of one app at the side of the screen: a tool's sections, the parts of a settings page.",
  examples: { Default, WithoutIcons, Folded, WithARouter },
  keys: [
    ["Tab", "Goes to the next place"],
    ["Enter", "Opens a folded group, or goes to the place"],
  ],
} satisfies Doc;
