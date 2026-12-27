"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * One link inside a sentence: the words stay in the ink of the text around
 * them and a 2 px `edge` underline marks them, growing to ink when pointed
 * at or focused. A link to another site carries the arrow and says so to
 * screen readers; it opens in the same tab.
 */

export interface LinkProps extends Omit<ComponentProps<"a">, "children"> {
  /** Another site: adds the arrow and says so to screen readers. */
  external?: boolean;
  /** Quiet grey words, for links that stand beside others of their kind. */
  quiet?: boolean;
  /** The link of a router in place of `<a>`, such as `<Link to="/about" />`. */
  render?: ReactElement;
  /** Read after the words of a link to another site. */
  externalLabel?: string;
  children: ReactNode;
}

export function Link({
  external,
  quiet,
  render,
  externalLabel = "(another site)",
  className,
  children,
  ...rest
}: LinkProps) {
  return useRender({
    render,
    defaultTagName: "a",
    props: {
      rel: external ? "noopener" : undefined,
      className: cn(
        // the hit area is 44 px tall without moving the lines around it
        "inline-block -my-2.5 min-h-target min-w-target rounded-item py-2.5",
        "underline decoration-edge decoration-2 underline-offset-4 wrap-anywhere",
        "hover:decoration-ink focus-visible:decoration-ink",
        quiet ? "text-quiet hover:text-ink" : "text-ink",
        focusRing,
        className,
      ),
      children: (
        <>
          {children}
          {external && (
            <>
              <Icon
                name="external"
                size={14}
                aria-hidden="true"
                className="ms-1 inline-block align-[-0.1em] text-quiet"
              />
              <span className="sr-only" style={{ display: "block" }}>
                {externalLabel}
              </span>
            </>
          )}
        </>
      ),
      ...rest,
    },
  });
}
