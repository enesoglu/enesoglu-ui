"use client";

import type { ComponentProps, ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { Icon } from "../brand/icon";
import { focusRing, rows } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * Places to go, as rows with 1 px lines or in one line for a footer. As on
 * the home page of enesoglu.com, the dot appears at the end of the name that
 * is pointed at or focused. The whole row is one link.
 */

export interface LinkListItem {
  /** The name of the place. */
  label: string;
  /** Where it goes. */
  href: string;
  /** A few quiet words at the end of the row: a year, a size, an address. */
  meta?: ReactNode;
  /** Another site: adds an arrow and says so to screen readers. It opens in the same tab. */
  external?: boolean;
  /** The page the visitor is on. */
  current?: boolean;
  /** The link of a router in place of `<a>`, such as `<Link to="/about" />`. */
  render?: ReactElement;
}

export interface LinkListProps extends Omit<ComponentProps<"ul">, "children"> {
  /** The places. */
  items: LinkListItem[];
  /** Names the list, and makes it a navigation landmark that screen readers can jump to. */
  label?: string;
  /** `rows` for a page, `line` for a footer. */
  layout?: "rows" | "line";
  /** Read after the name of a link to another site. */
  externalLabel?: string;
}

function Place({ item, layout, externalLabel }: { item: LinkListItem } & Pick<LinkListProps, "layout" | "externalLabel">) {
  const { label, href, meta, external, current, render } = item;
  const row = layout === "rows";
  return useRender({
    render,
    defaultTagName: "a",
    props: {
      href,
      "aria-current": current ? "page" : undefined,
      rel: external ? "noopener" : undefined,
      className: cn(
        "group/place rounded-item text-ink",
        row
          ? "flex min-h-row flex-wrap items-center justify-between gap-x-6 gap-y-0.5 py-3"
          : "inline-flex min-h-target min-w-target items-center",
        focusRing,
      ),
      children: (
        <>
          <span className={cn("min-w-0 wrap-anywhere", row ? "text-lg/7 font-bold" : "text-base/6 font-medium")}>
            {label}
            <Dot
              className={cn(
                "ms-[0.15em] origin-bottom transition-transform duration-dot ease-brand motion-reduce:transition-none",
                !current && "scale-0 group-hover/place:scale-100 group-focus-visible/place:scale-100",
              )}
              style={{ width: "0.3em", height: "0.3em" }}
            />
            {external && (
              <>
                <Icon name="external" size={row ? 16 : 14} aria-hidden="true" className="ms-1 inline-block align-[-0.1em] text-quiet" />
                {" "}
                <span className="sr-only">{externalLabel}</span>
              </>
            )}
          </span>
          {meta && <span className="text-base/6 text-quiet">{meta}</span>}
        </>
      ),
    },
  });
}

export function LinkList({
  items,
  label,
  layout = "rows",
  externalLabel = "(another site)",
  className,
  ...rest
}: LinkListProps) {
  const list = (
    <ul className={cn(layout === "rows" ? rows : "flex flex-wrap gap-x-6", className)} {...rest}>
      {items.map((item) => (
        <li key={item.href + item.label} className="min-w-0">
          <Place item={item} layout={layout} externalLabel={externalLabel} />
        </li>
      ))}
    </ul>
  );
  return label ? <nav aria-label={label}>{list}</nav> : list;
}
