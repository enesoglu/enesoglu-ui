"use client";

import { Toolbar } from "@base-ui/react/toolbar";
import { useId, useLayoutEffect, useRef, type ComponentProps } from "react";
import { Icon, type IconName } from "../brand/icon";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { CloseButton } from "./close-button";
import { Menu } from "./menu";

/**
 * What can be done with the chosen rows of a list. It comes up when the first
 * row is chosen and goes with the last. Paper on a 2 px `ink` border, the
 * count bold at the start, a cross that lets go of the choice at the end. On
 * a phone the actions form a row of their own, icon above word, within reach
 * of the thumb.
 *
 * Put it right after the list, in the same parent: it sticks to the bottom of
 * the screen and has its own place under the last row, so it never covers it.
 */

export interface BarAction {
  /** The word, as short as "Move". */
  label: string;
  /** Icon, 20 px. */
  icon: IconName;
  onSelect: () => void;
  /** Written in the error colour. */
  destructive?: boolean;
  /** Dimmed; the arrow keys still find it. */
  disabled?: boolean;
}

export interface ActionBarProps extends Omit<ComponentProps<"div">, "children" | "className"> {
  /** How many rows are chosen. The bar is there from 1. */
  count: number;
  /** The words for the count, which are also announced. */
  countLabel?: (count: number) => string;
  /** The actions, most used first. */
  actions: BarAction[];
  /** How many actions stand in the bar; the others go behind `moreLabel`. */
  limit?: number;
  /** Name of the button for the other actions. */
  moreLabel?: string;
  /** Lets go of every row. */
  onClear: () => void;
  /** Name of the cross. */
  clearLabel?: string;
  /** App colour of the menu with the other actions. */
  "data-app"?: string;
  className?: string;
}

const barButton =
  "max-sm:h-auto! max-sm:min-h-13 max-sm:flex-1 max-sm:flex-col max-sm:gap-1! max-sm:px-1! max-sm:text-sm/4! data-[disabled]:opacity-40";

function Bar({
  count,
  countLabel,
  actions,
  limit,
  moreLabel,
  onClear,
  clearLabel,
  className,
  "data-app": app,
  onFocus,
  onKeyDown,
  ...rest
}: ActionBarProps & Required<Pick<ActionBarProps, "countLabel" | "limit" | "moreLabel" | "clearLabel">>) {
  const countId = useId();
  const cross = useRef<HTMLButtonElement>(null);
  const cameFrom = useRef<HTMLElement>(null);

  // the bar goes away under the focus of whoever used it: give it back to the list
  useLayoutEffect(() => {
    const bar = cross.current?.closest('[role="toolbar"]');
    return () => {
      if (bar?.contains(document.activeElement) && cameFrom.current?.isConnected) cameFrom.current.focus();
    };
  }, []);

  const shown = actions.length > limit ? actions.slice(0, limit - 1) : actions;
  const others = actions.slice(shown.length);
  return (
    <Toolbar.Root
      aria-labelledby={countId}
      {...rest}
      data-app={app}
      onFocus={(event) => {
        onFocus?.(event);
        const from = event.relatedTarget;
        if (from instanceof HTMLElement && !event.currentTarget.contains(from) && !from.closest('[role="menu"]')) {
          cameFrom.current = from;
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && !event.defaultPrevented) onClear();
      }}
      className={cn(
        "sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-1 mx-auto mt-4 w-fit max-w-full max-sm:w-full",
        "flex flex-wrap items-center rounded-control border-2 border-ink bg-paper p-1.5 text-ink",
        "motion-safe:transition-[translate,opacity] motion-safe:duration-row motion-safe:ease-brand",
        "motion-safe:starting:translate-y-4 motion-safe:starting:opacity-0",
        className,
      )}
    >
      <span id={countId} className="ps-3 pe-4 text-base font-extrabold tabular-nums max-sm:flex-1">
        {countLabel(count)}
      </span>
      <div className="flex min-w-0 max-sm:order-last max-sm:mt-1.5 max-sm:w-full max-sm:border-t max-sm:border-line max-sm:pt-1.5">
        {shown.map((action) => (
          <Toolbar.Button
            key={action.label}
            disabled={action.disabled}
            onClick={action.onSelect}
            render={
              <Button kind="quiet" size="small" className={cn(barButton, action.destructive && "text-error!")}>
                <Icon name={action.icon} size={20} />
                {action.label}
              </Button>
            }
          />
        ))}
        {others.length > 0 && (
          <Menu
            side="top"
            align="end"
            data-app={app}
            items={others}
            trigger={
              <Toolbar.Button
                render={
                  <Button kind="quiet" size="small" className={barButton}>
                    <Icon name="dots" size={20} />
                    {moreLabel}
                  </Button>
                }
              />
            }
          />
        )}
      </div>
      <Toolbar.Button ref={cross} onClick={onClear} render={<CloseButton aria-label={clearLabel} />} />
    </Toolbar.Root>
  );
}

export function ActionBar({
  countLabel = (count) => `${count} selected`,
  limit = 4,
  moreLabel = "More",
  clearLabel = "Clear selection",
  ...rest
}: ActionBarProps) {
  return (
    <>
      {/* always there, so that the first choice is announced too */}
      <span role="status" className="sr-only">
        {rest.count > 0 && countLabel(rest.count)}
      </span>
      {rest.count > 0 && <Bar {...{ countLabel, limit, moreLabel, clearLabel }} {...rest} />}
    </>
  );
}
