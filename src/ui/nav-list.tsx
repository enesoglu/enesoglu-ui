"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Icon, type IconName } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * The places of one app, as rows of quiet words: the current one is bold
 * ink behind the dot, an icon can stand before the words and a count at
 * the end of the row. Groups give the rows names, and a group can fold
 * its rows away behind its plus.
 */

export interface NavItem {
  /** The words of the place. */
  label: ReactNode;
  /** Where it goes. Leave out for the place the visitor is already on. */
  href?: string;
  /** The link of a router in place of `<a>`, such as `<Link to="/receipts" />`. */
  render?: ReactElement;
  /** An icon before the words, 20 px. */
  icon?: IconName;
  /** A number at the end of the row: how many things wait there. */
  count?: number;
  /** The place the visitor is on: bold ink behind the dot. */
  current?: boolean;
}

export interface NavListGroup {
  /** Quiet words above the rows, above a 1 px line. */
  label?: string;
  /** The rows of the group. */
  items: NavItem[];
  /** The group folds its rows away behind its plus. */
  collapsible?: boolean;
  /** Rows shown, held by the app. */
  open?: boolean;
  /** Rows shown at the start. */
  defaultOpen?: boolean;
  /** Called when the rows show or hide. */
  onOpenChange?: (open: boolean) => void;
}

export interface NavListProps extends Omit<ComponentProps<"nav">, "children"> {
  /** The groups, from top to bottom; the first may go without a name. */
  groups: NavListGroup[];
}

const row = "flex min-h-11 w-full items-center gap-2.5 rounded-control px-2 text-base";
const heading =
  "group flex min-h-target w-full cursor-pointer items-center justify-between gap-2.5 rounded-control text-start text-sm font-medium text-ink";

function Place({ item, marks }: { item: NavItem; marks: boolean }) {
  const link = item.href !== undefined || item.render !== undefined;
  return useRender({
    render: item.render,
    defaultTagName: link ? "a" : "span",
    props: {
      href: link ? item.href : undefined,
      "aria-current": item.current ? "page" : undefined,
      className: cn(
        row,
        item.current ? "font-extrabold text-ink" : "font-medium text-quiet",
        link && cn("cursor-pointer", !item.current && "hover:text-ink", focusRing),
      ),
      children: (
        <>
          {marks && (
            <span className="grid size-5 shrink-0 place-items-center">
              {item.icon && <Icon name={item.icon} size={20} />}
            </span>
          )}
          {item.current && <Dot />}
          <span className="min-w-0 flex-1 break-words">{item.label}</span>
          {item.count !== undefined && (
            <>
              {" "}
              <span className="shrink-0 text-sm/5 font-medium text-quiet">{item.count}</span>
            </>
          )}
        </>
      ),
    },
  });
}

/** Whether any row of the group carries an icon, so that all words start at one edge. */
const hasIcon = (items: NavItem[]) => items.some((item) => item.icon !== undefined);

export function NavList({ groups, className, ...rest }: NavListProps) {
  return (
    <nav className={cn("flex flex-col gap-6", className)} {...rest}>
      {groups.map((group, index) => {
        const marks = hasIcon(group.items);
        const rows = (
          <ul>
            {group.items.map((item) => (
              <li key={String(item.label)}>
                <Place item={item} marks={marks} />
              </li>
            ))}
          </ul>
        );
        if (group.label === undefined) return <div key={index}>{rows}</div>;
        if (group.collapsible) {
          return (
            <Collapsible.Root
              key={index}
              open={group.open}
              defaultOpen={group.defaultOpen ?? true}
              onOpenChange={group.onOpenChange && ((open: boolean) => group.onOpenChange?.(open))}
              className="flex flex-col gap-2"
            >
              <div className="border-b border-line">
                <Collapsible.Trigger className={cn(heading, focusRing)}>
                  <span className="min-w-0 break-words">{group.label}</span>
                  <span className="grid size-5 shrink-0 place-items-center">
                    <Icon name="plus" size={20} className="group-data-[panel-open]:hidden" />
                    <Icon name="minus" size={20} className="hidden group-data-[panel-open]:block" />
                  </span>
                </Collapsible.Trigger>
              </div>
              <Collapsible.Panel
                className={cn(
                  "h-(--collapsible-panel-height) transition-[height] duration-row ease-brand motion-reduce:transition-none",
                  "data-[starting-style]:h-0 data-[starting-style]:overflow-hidden data-[ending-style]:h-0 data-[ending-style]:overflow-hidden",
                )}
              >
                {rows}
              </Collapsible.Panel>
            </Collapsible.Root>
          );
        }
        return (
          <div key={index} className="flex flex-col gap-2">
            <p className="border-b border-line pb-2 text-sm font-medium text-ink">{group.label}</p>
            {rows}
          </div>
        );
      })}
    </nav>
  );
}
