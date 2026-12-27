import { Icon, iconPaths, type IconName } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";

/** The name is what you pass as `name`. */
function AllIcons() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-x-4 gap-y-8">
      {(Object.keys(iconPaths) as IconName[]).map((name) => (
        <li key={name} className="grid justify-items-start gap-2 text-sm text-quiet">
          <Icon name={name} className="text-ink" />
          {name}
        </li>
      ))}
    </ul>
  );
}

/** The line is as thick at every size. */
function Sizes() {
  return (
    <div className="flex items-center gap-6">
      <Icon name="search" size={16} />
      <Icon name="search" size={20} />
      <Icon name="search" />
      <Icon name="search" size={32} />
    </div>
  );
}

/** Without words beside it an icon needs a name. */
function WithName() {
  return <Icon name="lock" role="img" aria-label="Locked" />;
}

export default {
  use: "Beside words, or alone inside an icon button.",
  examples: { AllIcons, Sizes, WithName },
  keys: [],
} satisfies Doc;
