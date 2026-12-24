import type { Doc } from "../../showcase/doc";
import { Kbd } from "../../ui/kbd";
import { Text } from "../../ui/text";

/** `Mod` follows the computer you are on. */
function Default() {
  return <Kbd keys="Mod+K" />;
}

function MacAndOthers() {
  return (
    <dl className="max-w-120 divide-y divide-line border-y border-line">
      {(["mac", "other"] as const).map((platform) => (
        <div key={platform} className="flex min-h-row flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <dt>{platform === "mac" ? "Mac" : "Windows and Linux"}</dt>
          <dd className="flex flex-wrap gap-4">
            <Kbd platform={platform} keys="Mod+Shift+P" />
            <Kbd platform={platform} keys="Alt+Enter" />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A space in `keys` means one after the other. */
function Sequence() {
  return <Kbd keys="G R" />;
}

/** The list of shortcuts of an app. */
function Shortcuts() {
  return (
    <dl className="max-w-120 divide-y divide-line border-y border-line">
      {[
        ["Search", "Mod+K"],
        ["Add receipt", "N"],
        ["Next row", "Down"],
        ["Delete row", "Delete"],
        ["Close", "Escape"],
      ].map(([name, keys]) => (
        <div key={name} className="flex min-h-row items-center justify-between gap-4">
          <dt>{name}</dt>
          <dd>
            <Kbd keys={keys} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Translated() {
  return (
    <Text lang="tr">
      Satırı silmek için <Kbd keys="Shift+Delete" names={{ Delete: "Sil" }} /> tuşlarına bas.
    </Text>
  );
}

export default {
  use: "Shows a shortcut beside the action it starts, or in a list of shortcuts.",
  examples: { Default, MacAndOthers, Sequence, Shortcuts, Translated },
  keys: [],
} satisfies Doc;
