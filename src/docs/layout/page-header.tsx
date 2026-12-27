import type { Doc } from "../../showcase/doc";
import { Button } from "../../ui/button";
import { IconButton } from "../../ui/icon-button";
import { Icon } from "../../brand/icon";
import { PageHeader } from "../../ui/page-header";
import { Separator } from "../../ui/separator";

/** The title is the largest thing on the screen; one quiet line under it, actions at the right. */
function Default() {
  return (
    <PageHeader level={2}
      title="Receipts"
      description="Every photo becomes a row here once its total is read."
      actions={
        <Button>
          <Icon name="plus" size={20} />
          Add a receipt
        </Button>
      }
    />
  );
}

/** A quiet back link with a chevron above; it also takes the link of a router. */
function WithBack() {
  const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...rest} href={to} data-to={to} />
  );
  return (
    <PageHeader level={2}
      back={{ label: "Settings", render: <RouterLink to="/settings" /> }}
      title="Stores"
      description="Names the app remembers, so a receipt finds its place."
    />
  );
}

/** Long words break instead of pushing the page wide, and the actions hold their row. */
function LongTitle() {
  return (
    <PageHeader level={2}
      title="Haushaltsausgabenzusammenfassungen"
      description="One row per month, with the stores that took part."
      actions={
        <>
          <IconButton size="small" aria-label="Search months">
            <Icon name="search" size={20} />
          </IconButton>
          <Button kind="secondary" size="small">
            Compare
          </Button>
        </>
      }
    />
  );
}

/** A header that sits above the rows it names. */
function AboveRows() {
  return (
    <div>
      <PageHeader level={2} title="Spending" description="This month, by category." />
      <div className="mt-8" />
      <Separator />
      <ul className="divide-y divide-line">
        <li className="flex min-h-row items-center justify-between py-3 text-base">
          <span>Groceries</span>
          <span className="font-bold">4.812,00 ₺</span>
        </li>
        <li className="flex min-h-row items-center justify-between py-3 text-base">
          <span>Transport</span>
          <span className="font-bold">1.260,50 ₺</span>
        </li>
      </ul>
    </div>
  );
}

export default {
  use: "The head of a page: title, one quiet line, the actions and the way back.",
  examples: { Default, WithBack, LongTitle, AboveRows },
  keys: [["Tab", "Goes to the back link, then the actions"]],
} satisfies Doc;
