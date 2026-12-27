"use client";

import { Fragment, useSyncExternalStore, type ComponentProps } from "react";
import { cn } from "../lib/utils";

/**
 * Keys to press, one cap for each. `Mod` is ⌘ on a Mac and Ctrl elsewhere,
 * and the other names follow the computer in the same way. Screen readers
 * hear the names, never the signs.
 */

export interface KbdProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** Keys held together, joined with `+`: `Mod+K`. A space means one after the other: `G R`. */
  keys: string;
  /** Whose names to use. `auto` asks the browser, and is `other` on the server. */
  platform?: "auto" | "mac" | "other";
  /** Other words for keys, such as `{ Delete: "Sil" }`. */
  names?: Record<string, string>;
  /** Read between keys that are pressed one after the other. */
  thenLabel?: string;
}

type Key = { sign: string; name: string };

const both: Record<string, Key> = {
  up: { sign: "↑", name: "Up" },
  down: { sign: "↓", name: "Down" },
  left: { sign: "←", name: "Left" },
  right: { sign: "→", name: "Right" },
  escape: { sign: "Esc", name: "Escape" },
  plus: { sign: "+", name: "Plus" },
};

const mac: Record<string, Key> = {
  ...both,
  mod: { sign: "⌘", name: "Command" },
  meta: { sign: "⌘", name: "Command" },
  ctrl: { sign: "⌃", name: "Control" },
  alt: { sign: "⌥", name: "Option" },
  shift: { sign: "⇧", name: "Shift" },
  enter: { sign: "↩", name: "Return" },
  backspace: { sign: "⌫", name: "Delete" },
};

const other: Record<string, Key> = {
  ...both,
  mod: { sign: "Ctrl", name: "Control" },
  ctrl: { sign: "Ctrl", name: "Control" },
  meta: { sign: "Win", name: "Windows" },
};

const never = () => () => {};
const onMac = () => /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

export function Kbd({ keys, platform = "auto", names = {}, thenLabel = "then", className, ...rest }: KbdProps) {
  const asked = useSyncExternalStore(never, onMac, () => false);
  const table = (platform === "auto" ? asked : platform === "mac") ? mac : other;
  const keyOf = (key: string): Key => {
    if (names[key]) return { sign: names[key], name: names[key] };
    return table[key.toLowerCase()] ?? { sign: key, name: key };
  };

  return (
    <kbd className={cn("inline-flex flex-wrap items-center gap-1 align-middle font-sans", className)} {...rest}>
      {keys
        .trim()
        .split(/\s+/)
        .map((chord, step) => (
          <Fragment key={step}>
            {step > 0 && <span className="px-0.5 text-sm/6 text-quiet">{` ${thenLabel} `}</span>}
            {chord.split("+").map((key, index) => {
              const { sign, name } = keyOf(key);
              return (
                <Fragment key={index}>
                  {index > 0 && <span className="sr-only">+</span>}
                  <kbd className="inline-flex h-7 min-w-7 items-center justify-center rounded-mark border border-edge bg-paper px-1.5 font-sans text-sm/none font-medium text-ink">
                    {sign === name ? (
                      sign
                    ) : (
                      <>
                        <span aria-hidden="true">{sign}</span>
                        <span className="sr-only">{name}</span>
                      </>
                    )}
                  </kbd>
                </Fragment>
              );
            })}
          </Fragment>
        ))}
    </kbd>
  );
}
