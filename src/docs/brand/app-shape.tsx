import { AppShape } from "../../brand/app-shape";
import type { Doc } from "../../showcase/doc";
import { apps } from "../../showcase/settings";

/** The mark in the app colour. Partner colours never change. */
function Marks() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      {apps.map((app) => (
        <span key={app} data-app={app} className="text-accent-text">
          <AppShape app={app} height={44} aria-label={app} role="img" />
        </span>
      ))}
    </div>
  );
}

export default {
  use: "The mark of an app: in its header, in a list of apps.",
  examples: { Marks },
  keys: [],
} satisfies Doc;
