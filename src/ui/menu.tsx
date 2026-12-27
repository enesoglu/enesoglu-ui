"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ReactElement, ReactNode } from "react";
import { Icon, type IconName } from "../brand/icon";
import { popupMove, popupPadding, type PopupAlign, type PopupSide } from "../lib/popup";
import { listItem, popupLayer, popupSurface } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * A list of actions that opens from a button. The surface and the rows are
 * those of the select: paper on a 1 px `line` border, rows of 44 px, the
 * highlighted one on `line`. The current choice is bold behind the small dot,
 * a setting that is on has a check. A destructive row is written in the error
 * colour and, highlighted, drawn like the destructive button.
 */

interface MenuRow {
  /** The words. They say what happens: "Rename", not "Name". */
  label: ReactNode;
  /** Icon before the words, 20 px. */
  icon?: IconName;
  /** Dimmed; the arrow keys still find it. */
  disabled?: boolean;
  /** What typing letters looks for, when `label` is not plain text. */
  textValue?: string;
}

/** Does something, or goes somewhere when it has `href`. */
export interface MenuAction extends MenuRow {
  type?: "action";
  /** Called when it is picked. */
  onSelect?: () => void;
  /** Makes the row a link. */
  href?: string;
  /** The element of a link row, such as a router's `<Link to="…" />`. */
  render?: ReactElement;
  /** Keys that do the same outside the menu, such as "Ctrl D". The menu only shows them. */
  shortcut?: ReactNode;
  /** Deletes or ends something. */
  destructive?: boolean;
  /** Leaves the menu open when `false`. */
  closeOnSelect?: boolean;
}

/** A setting that is on or off. The menu stays open, so several can be set. */
export interface MenuCheck extends Omit<MenuRow, "icon"> {
  type: "check";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  closeOnSelect?: boolean;
}

/** One choice out of a few. Picking one closes the menu. */
export interface MenuChoice {
  type: "choice";
  /** Quiet words above the choices, which also name them. */
  label?: ReactNode;
  options: (Omit<MenuRow, "icon"> & { value: string })[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  closeOnSelect?: boolean;
}

/** More rows behind one row. */
export interface MenuMore extends MenuRow {
  type: "more";
  items: MenuItem[];
}

/** Rows that belong together, under a name. */
export interface MenuGroup {
  type: "group";
  label: ReactNode;
  items: MenuItem[];
}

export type MenuItem = MenuAction | MenuCheck | MenuChoice | MenuMore | MenuGroup | { type: "line" };

export interface MenuProps {
  /** The button that opens the menu. An icon button needs its `aria-label`. */
  trigger: ReactElement;
  /** The rows, from top to bottom. */
  items: MenuItem[];
  /** Edge of the trigger it stands on. */
  side?: PopupSide;
  /** Where along that edge. Use `end` for a button at the end of a row. */
  align?: PopupAlign;
  /** Open state, controlled. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** What gets focus when it closes; the trigger without it. */
  finalFocus?: BaseMenu.Popup.Props["finalFocus"];
  /** App colour of the menu, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  /** Classes for the open list. */
  className?: string;
}

const list = cn(
  popupSurface,
  popupMove,
  "max-h-(--available-height) min-w-[max(12rem,var(--anchor-width))] max-w-[min(20rem,var(--available-width))]",
  "overflow-y-auto overscroll-contain p-1.5",
);
const groupLabel = "px-4 pt-3 pb-1 text-sm text-quiet";
const line = "mx-4 my-1.5 h-px bg-line";
/* the error colour is too weak on `line`, so this row gets a border in place of a background */
const destructiveRow =
  "text-error data-[highlighted]:bg-paper! data-[highlighted]:inset-ring-2 data-[highlighted]:inset-ring-error";

/** Whether the words of a list start behind a mark, so that they all share one edge. */
const hasMarks = (items: MenuItem[]): boolean =>
  items.some((item) => {
    if (item.type === "line") return false;
    if (item.type === "check" || item.type === "choice") return true;
    if (item.type === "group") return hasMarks(item.items);
    return item.icon !== undefined;
  });

const textOf = ({ label, textValue }: MenuRow) => textValue ?? (typeof label === "string" ? label : undefined);

function Mark({ shown, children }: { shown: boolean; children?: ReactNode }) {
  return shown && <span className="grid size-5 shrink-0 place-items-center">{children}</span>;
}

const Words = ({ children }: { children: ReactNode }) => <span className="min-w-0 flex-1 break-words">{children}</span>;

function Rows({ items, marks, app }: { items: MenuItem[]; marks: boolean; app?: string }) {
  return items.map((item, index) => {
    switch (item.type) {
      case "line":
        return <BaseMenu.Separator key={index} className={line} />;

      case "group":
        return (
          <BaseMenu.Group key={index}>
            <BaseMenu.GroupLabel className={groupLabel}>{item.label}</BaseMenu.GroupLabel>
            <Rows items={item.items} marks={marks} app={app} />
          </BaseMenu.Group>
        );

      case "check":
        return (
          <BaseMenu.CheckboxItem
            key={index}
            label={textOf(item)}
            disabled={item.disabled}
            checked={item.checked}
            defaultChecked={item.defaultChecked}
            onCheckedChange={(checked) => item.onCheckedChange?.(checked)}
            closeOnClick={item.closeOnSelect ?? false}
            className={cn(listItem, "data-[checked]:font-normal!")}
          >
            <Mark shown>
              <BaseMenu.CheckboxItemIndicator render={<Icon name="check" size={20} />} />
            </Mark>
            <Words>{item.label}</Words>
          </BaseMenu.CheckboxItem>
        );

      case "choice":
        return (
          <BaseMenu.Group key={index}>
            {item.label && <BaseMenu.GroupLabel className={groupLabel}>{item.label}</BaseMenu.GroupLabel>}
            <BaseMenu.RadioGroup
              value={item.value}
              defaultValue={item.defaultValue}
              onValueChange={(value: string) => item.onValueChange?.(value)}
            >
              {item.options.map((option) => (
                <BaseMenu.RadioItem
                  key={option.value}
                  value={option.value}
                  label={textOf(option)}
                  disabled={option.disabled}
                  closeOnClick={item.closeOnSelect ?? true}
                  className={listItem}
                >
                  <Mark shown>
                    <BaseMenu.RadioItemIndicator render={<Dot />} />
                  </Mark>
                  <Words>{option.label}</Words>
                </BaseMenu.RadioItem>
              ))}
            </BaseMenu.RadioGroup>
          </BaseMenu.Group>
        );

      case "more":
        return (
          <BaseMenu.SubmenuRoot key={index} disabled={item.disabled}>
            <BaseMenu.SubmenuTrigger
              label={textOf(item)}
              disabled={item.disabled}
              className={cn(listItem, "data-[popup-open]:bg-line")}
            >
              <Mark shown={marks}>{item.icon && <Icon name={item.icon} size={20} />}</Mark>
              <Words>{item.label}</Words>
              <Icon name="right" size={16} className="-me-1 ms-4 rtl:-scale-x-100" />
            </BaseMenu.SubmenuTrigger>
            <List items={item.items} app={app} sub />
          </BaseMenu.SubmenuRoot>
        );

      default: {
        const row = {
          label: textOf(item),
          onClick: item.onSelect && (() => item.onSelect?.()),
          closeOnClick: item.closeOnSelect ?? true,
          className: cn(listItem, item.destructive && destructiveRow),
          children: (
            <>
              <Mark shown={marks}>{item.icon && <Icon name={item.icon} size={20} />}</Mark>
              <Words>{item.label}</Words>
              {item.shortcut && (
                <span className="ms-6 shrink-0 text-sm text-quiet group-data-[highlighted]:text-ink">{item.shortcut}</span>
              )}
            </>
          ),
        };
        // a link cannot be disabled, so a disabled one is drawn as a plain row
        return (item.href !== undefined || item.render) && !item.disabled ? (
          <BaseMenu.LinkItem key={index} href={item.href} render={item.render} {...row} />
        ) : (
          <BaseMenu.Item key={index} disabled={item.disabled} {...row} />
        );
      }
    }
  });
}

interface ListProps extends Pick<MenuProps, "items" | "side" | "align" | "finalFocus" | "className"> {
  app?: string;
  /** Opens beside a row, its first row level with it. */
  sub?: boolean;
}

function List({ items, side, align, finalFocus, className, app, sub = false }: ListProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side={side}
        align={align}
        sideOffset={sub ? 2 : 6}
        alignOffset={sub ? -7 : 0}
        collisionPadding={popupPadding}
        className={popupLayer}
      >
        <BaseMenu.Popup data-app={app} finalFocus={finalFocus} className={cn(list, className)}>
          <Rows items={items} marks={hasMarks(items)} app={app} />
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export function Menu({
  trigger,
  items,
  side = "bottom",
  align = "start",
  open,
  defaultOpen,
  onOpenChange,
  finalFocus,
  className,
  "data-app": app,
}: MenuProps) {
  return (
    <BaseMenu.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <BaseMenu.Trigger render={trigger} />
      <List items={items} side={side} align={align} finalFocus={finalFocus} className={className} app={app} />
    </BaseMenu.Root>
  );
}
