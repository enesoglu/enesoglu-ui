"use client";

import type { ComponentProps, ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Menu, type MenuItem } from "./menu";

/**
 * The trail of pages above the current one. The last crumb is the page
 * itself: bold ink behind the dot. When the trail is long, the crumbs in
 * the middle move into a menu behind three dots; the first crumb and the
 * last two stay.
 */

export interface BreadcrumbItem {
  /** The name of the place. */
  label: ReactNode;
  /** Where it goes. Leave out on the last crumb. */
  href?: string;
  /** The link of a router in place of `<a>`, such as `<Link to="/receipts" />`. */
  render?: ReactElement;
  /** The page the visitor is on: bold ink with the dot. */
  current?: boolean;
}

export interface BreadcrumbsProps extends Omit<ComponentProps<"nav">, "children"> {
  /** The places, from the one highest to the current page. */
  items: BreadcrumbItem[];
  /** Names the trail for screen readers. */
  label?: string;
  /** The most crumbs drawn before the middle ones move into the menu. */
  max?: number;
  /** The name of the button that opens the hidden crumbs. */
  hiddenLabel?: string;
  /** App colour of the overflow menu, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
}

const crumb =
  "inline-flex min-h-target min-w-target max-w-full items-center gap-2 rounded-control pt-0.5 text-base wrap-anywhere";
const chevron = "shrink-0 text-quiet rtl:-scale-x-100";

function Place({ item }: { item: BreadcrumbItem }) {
  const link = item.href !== undefined || item.render !== undefined;
  return useRender({
    render: item.render,
    defaultTagName: link ? "a" : "span",
    props: {
      href: link ? item.href : undefined,
      "aria-current": item.current ? "page" : undefined,
      className: cn(
        crumb,
        item.current ? "font-extrabold text-ink" : "font-medium text-quiet",
        link && cn("cursor-pointer hover:text-ink", focusRing),
      ),
      children: (
        <>
          {item.current && <Dot />}
          {item.label}
        </>
      ),
    },
  });
}

export function Breadcrumbs({
  items,
  label = "Breadcrumb",
  max = 4,
  hiddenLabel = "More pages",
  className,
  "data-app": app,
  ...rest
}: BreadcrumbsProps) {
  const collapsed = items.length > Math.max(max, 3);
  const shown = collapsed ? [items[0], null, items.at(-2)!, items.at(-1)!] : items;
  const hidden: MenuItem[] = collapsed
    ? items.slice(1, -2).map((item) => ({ label: item.label, href: item.href, render: item.render }))
    : [];
  return (
    <nav aria-label={label} data-app={app} className={className} {...rest}>
      <ol role="list" className="flex flex-wrap items-center">
        {shown.map((item, index) => (
          <li key={index} className="flex min-w-0 max-w-full items-center">
            {item === null ? (
              <Menu
                data-app={app}
                trigger={
                  <button
                    type="button"
                    aria-label={hiddenLabel}
                    className={cn(crumb, "cursor-pointer justify-center px-3 font-medium text-quiet hover:text-ink", focusRing)}
                  >
                    <Icon name="dots" size={20} />
                  </button>
                }
                items={hidden}
              />
            ) : (
              <Place item={item} />
            )}
            {index < shown.length - 1 && (
              <Icon name="right" size={14} aria-hidden="true" className={cn(chevron, "mx-2")} />
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
