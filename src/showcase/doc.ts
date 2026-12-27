import type { ComponentType } from "react";

/**
 * One page of the showcase: the default export of
 * `src/docs/<group>/<name>.tsx`, where `<name>` is the name of the registry
 * item. The title, the install command and the props table come from the
 * registry and the component's source.
 */
export interface Doc {
  /** One sentence: when to use it. */
  use: string;
  /**
   * The live examples, one per state. The key is the title ("WithHint" reads
   * "With hint"), the comment above the function is the sentence beside it,
   * and the function is the code that is shown.
   */
  examples: Record<string, ComponentType>;
  /** Keys and what they do. Empty for something without keyboard use. */
  keys: [key: string, does: string][];
  /** What the overview draws; the first example without it. */
  preview?: ComponentType;
  /** Takes a full row in the overview. */
  wide?: boolean;
}
