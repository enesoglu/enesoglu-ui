import type { Doc } from "../../showcase/doc";
import { AppShell } from "../../ui/app-shell";
import { Heading } from "../../ui/heading";
import { List, ListRow } from "../../ui/list";
import { NavList } from "../../ui/nav-list";
import { PageHeader } from "../../ui/page-header";

/** receipt holds its page from the top: sections in the header, the current one behind the dot. */
function Top() {
  return (
    <AppShell
      app="receipt"
      mainId="receipt-page"
      fill={false}
      sections={[
        { label: "Receipts", href: "#/layout/app-shell", current: true, count: 3 },
        { label: "Spending", href: "#/spending" },
        { label: "Stores", href: "#/stores" },
      ]}
      more={[{ label: "Settings", href: "#/settings" }, { label: "Help", href: "#/help" }]}
    >
      <div id="receipt-page" tabIndex={-1} className="outline-none">
        <PageHeader level={2} title="To check" description="Every photo becomes a row here once its total is read." />
        <div className="mt-8">
          <List>
            <ListRow title="Example Market" description="Today, 14:02" meta="128,00 ₺" trailing="To check" href="#/receipt/128" />
            <ListRow title="The corner shop" description="Today, 09:41" meta="56,50 ₺" trailing="To check" href="#/receipt/127" />
          </List>
        </div>
      </div>
    </AppShell>
  );
}

/** cv is a tool: its places stand in a list at the side, behind a 1 px line. */
function Side() {
  return (
    <AppShell
      app="cv"
      layout="side"
      mainId="cv-page"
      fill={false}
      navigation={
        <NavList
          aria-label="cv places"
          groups={[
            {
              label: "Editor",
              items: [
                { label: "Code", href: "#/code", current: true },
                { label: "Theme", href: "#/theme" },
              ],
            },
            {
              label: "Print",
              items: [{ label: "PDF", href: "#/pdf" }, { label: "Paper", href: "#/paper" }],
            },
          ]}
        />
      }
    >
      <div id="cv-page" tabIndex={-1} className="outline-none">
        <Heading level={2} size="large">
          This month
        </Heading>
        <p className="mt-3 max-w-[65ch] text-lg/7 text-quiet">
          The code pane and the print pane share one screen; the list at the
          side walks between them.
        </p>
      </div>
    </AppShell>
  );
}

export default {
  use: "Everything around the page of one app: the header with its sections, or a side list for a tool, the drawer on a phone and the skip link.",
  examples: { Top, Side },
  keys: [
    ["Tab", "The skip link first, then the header, then the page"],
    ["Enter", "Opens the More word or the drawer of a phone"],
    ["Escape", "Closes the drawer and returns to its button"],
  ],
} satisfies Doc;
