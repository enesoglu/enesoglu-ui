import { AddressLogo } from "../../brand/address-logo";
import type { Doc } from "../../showcase/doc";
import { apps } from "../../showcase/settings";

/** The dot becomes the shape of the app. */
function Addresses() {
  return (
    <div className="grid gap-6">
      {apps.map((app) => (
        <span key={app} data-app={app} className="min-w-0 text-accent-text">
          <AddressLogo app={app} className="h-8 w-auto max-w-full" />
        </span>
      ))}
    </div>
  );
}

export default {
  use: "The address as a logo, where the name of the site stands alone.",
  examples: { Addresses },
  keys: [],
} satisfies Doc;
