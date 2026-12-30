"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon, type IconName } from "../brand/icon";
import { disabledControl, focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { IconButton } from "./icon-button";
import { Menu, type MenuItem } from "./menu";

/**
 * A row of small actions under one name. One tab stop: the arrow keys walk
 * the row, Home and End reach its ends. What does not fit moves into the
 * menu behind the three dots, measured again whenever the row is resized;
 * without JavaScript every action stays in the row and the row wraps.
 */

export interface ToolbarItem {
  /** The words on the button. They say what happens: "Rename", not "Name". */
  label: ReactNode;
  /** An icon before the words, 20 px. */
  icon?: IconName;
  /** What the button does. */
  onSelect?: () => void;
  /** Off; the arrow keys step over it. */
  disabled?: boolean;
  /** Deletes or ends something. */
  destructive?: boolean;
}

export interface ToolbarProps {
  /** The actions, from start to end. */
  items: ToolbarItem[];
  /** Names the toolbar for screen readers. */
  label: string;
  /** The name of the button that holds what does not fit. */
  moreLabel?: string;
  /** App colour of the overflow menu, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  /** Classes for the row. */
  className?: string;
}

const gap = 8; // the `gap-2` of the row
const moreWidth = 44 + gap; // the three-dots button and its gap

const itemClass = (destructive?: boolean) =>
  cn(
    "inline-flex min-h-target cursor-pointer items-center gap-2 rounded-control px-3 text-base font-medium",
    destructive ? "text-error hover:text-error" : "text-quiet hover:text-ink",
    focusRing,
    disabledControl,
  );

export function Toolbar({ items, label, moreLabel = "More", "data-app": app, className }: ToolbarProps) {
  const rtl = useDirection() === "rtl";
  const box = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const more = useRef<HTMLButtonElement | null>(null);
  const [hiddenCount, setHiddenCount] = useState(items.length);
  const [stop, setStop] = useState(0);

  const fit = useCallback(() => {
    const row = box.current;
    if (!row || row.clientWidth === 0) return; // no layout yet, or in a hidden tab
    const budget = row.clientWidth;
    const all = buttons.current.filter((button) => button !== null);
    // a hidden button has no width: draw them all, measure, and hide them again before the browser paints
    const off = all.map((button) => button.hidden);
    all.forEach((button) => (button.hidden = false));
    const drawn = all.map((button) => button.offsetWidth);
    all.forEach((button, index) => (button.hidden = off[index]));
    const whole = drawn.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, drawn.length - 1);
    if (whole <= budget) {
      setHiddenCount(drawn.length);
      return;
    }
    let used = 0;
    let fits = 0;
    for (let index = 0; index < drawn.length; index++) {
      const withThis = used + (index > 0 ? gap : 0) + drawn[index];
      if (withThis + moreWidth > budget) break;
      used = withThis;
      fits = index + 1;
    }
    // what no longer fits gives its focus to the three dots
    const active = document.activeElement as HTMLElement | null;
    if (fits < drawn.length && active && (buttons.current.slice(fits) as (HTMLElement | null)[]).includes(active)) {
      more.current?.focus();
    }
    setHiddenCount(fits);
  }, []);

  // `items` written inline are new on every render: the row is measured again, the open menu stays
  useLayoutEffect(fit, [items, fit]);

  // measure again whenever the row changes size, and once the font is there
  useEffect(() => {
    void document.fonts?.ready.then(fit);
    const row = box.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => fit());
    observer.observe(row);
    return () => observer.disconnect();
  }, [fit]);

  const shown = hiddenCount < items.length;
  // where Tab may land: the actions in the row that are on, and the three dots when they show
  const stops = items.reduce<number[]>((list, item, index) => {
    if (index < hiddenCount && !item.disabled) list.push(index);
    return list;
  }, []);
  if (shown) stops.push(items.length);
  const stopAt = stops.includes(stop) ? stop : (stops[0] ?? 0);

  const walk = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // the open menu hangs at the end of the page, but React sends its keys here too
    if (!event.currentTarget.contains(event.target as Node)) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    // read the buttons where they stand, not where a render saw them
    const targets = stops
      .map((stop) => (stop === items.length ? more.current : buttons.current[stop]))
      .filter(Boolean) as HTMLButtonElement[];
    if (targets.length === 0) return;
    const at = targets.indexOf(document.activeElement as HTMLButtonElement);
    const forward = rtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? targets.length - 1
          : forward
            ? at === -1
              ? 0
              : (at + 1) % targets.length
            : at === -1
              ? targets.length - 1
              : (at - 1 + targets.length) % targets.length;
    targets[next]?.focus();
    setStop(stops[next]);
  };

  const menuItems: MenuItem[] = items.slice(hiddenCount).map((item) => ({
    label: item.label,
    icon: item.icon,
    onSelect: item.onSelect,
    destructive: item.destructive,
    disabled: item.disabled,
    textValue: typeof item.label === "string" ? item.label : undefined,
  }));

  return (
    <div
      ref={box}
      role="toolbar"
      aria-label={label}
      onKeyDown={walk}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {items.map((item, index) => (
        <button
          key={index}
          ref={(button) => {
            buttons.current[index] = button;
          }}
          type="button"
          disabled={item.disabled}
          hidden={index >= hiddenCount}
          tabIndex={index === stopAt ? 0 : -1}
          onFocus={() => setStop(index)}
          onClick={() => item.onSelect?.()}
          className={itemClass(item.destructive)}
        >
          {item.icon && <Icon name={item.icon} size={20} />}
          {item.label}
        </button>
      ))}
      {shown && (
        <Menu
          data-app={app}
          trigger={
            <IconButton
              ref={(button) => {
                more.current = button;
              }}
              size="small"
              aria-label={moreLabel}
              tabIndex={stopAt === items.length ? 0 : -1}
              onFocus={() => setStop(items.length)}
            >
              <Icon name="dots" />
            </IconButton>
          }
          items={menuItems}
        />
      )}
    </div>
  );
}
