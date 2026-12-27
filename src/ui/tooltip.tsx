"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { popupMove, popupPadding, type PopupAlign, type PopupSide } from "../lib/popup";
import { focusRing, popupLayer, popupSurface } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * The name of an icon button, shown on hover and keyboard focus: `ink` with
 * `paper` words, 14 px medium, radius 10 px, no arrow. It is drawn the other
 * way round from everything that can be pressed. It does not exist on touch
 * and screen readers skip it, so the button keeps its own `aria-label`. What
 * people need to know goes in an `InfoTip`: a small button that also opens
 * by a tap and is read out.
 */

export interface TooltipProps {
  /** The words: the name of the button, not a sentence. */
  content: ReactNode;
  /** Keys that do the same, such as "Ctrl Z". */
  shortcut?: ReactNode;
  /** The button it names. Give it the same words as `aria-label`. */
  children: ReactElement;
  /** Edge of the button it stands on. */
  side?: PopupSide;
  /** Where along that edge. */
  align?: PopupAlign;
  /** Milliseconds of hovering before it shows. Keyboard focus shows it at once. */
  delay?: number;
  /** Shows nothing, for example when the button already has room for its words. */
  disabled?: boolean;
  /** Open state, controlled. */
  open?: boolean;
  /** Called when it shows or hides. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function Tooltip({
  content,
  shortcut,
  children,
  side = "top",
  align = "center",
  delay,
  disabled,
  open,
  onOpenChange,
  className,
}: TooltipProps) {
  return (
    <BaseTooltip.Root open={open} onOpenChange={onOpenChange} disabled={disabled}>
      <BaseTooltip.Trigger render={children} delay={delay} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={side}
          align={align}
          sideOffset={8}
          collisionPadding={popupPadding}
          className={cn(popupLayer, "pointer-events-none")}
        >
          <BaseTooltip.Popup
            // the button already has this name; without this it would be read twice
            aria-hidden="true"
            className={cn(
              popupMove,
              "flex max-w-64 items-baseline gap-3 rounded-item bg-ink px-3 py-2 text-sm font-medium text-paper",
              className,
            )}
          >
            <span className="min-w-0 break-words">{content}</span>
            {shortcut && <span className="shrink-0 font-normal opacity-75">{shortcut}</span>}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}

export interface TooltipGroupProps {
  /** A toolbar or a page. After the first tooltip, its neighbours show at once. */
  children: ReactNode;
  /** Milliseconds of hovering before the first one shows. */
  delay?: number;
}

export function TooltipGroup({ children, delay }: TooltipGroupProps) {
  return <BaseTooltip.Provider delay={delay}>{children}</BaseTooltip.Provider>;
}

export interface InfoTipProps extends Omit<ComponentProps<"button">, "children" | "className"> {
  /** Name of the button, such as "About tax". */
  label: string;
  /** What there is to know, in one to three sentences. */
  children: ReactNode;
  /** Edge of the button it stands on. */
  side?: PopupSide;
  /** Where along that edge. */
  align?: PopupAlign;
  /** App colour of the open words, which are mounted outside the page's `data-app`. */
  "data-app"?: string;
  /** Classes for the button. */
  className?: string;
}

export function InfoTip({
  label,
  children,
  side = "top",
  align = "center",
  className,
  "data-app": app,
  ...rest
}: InfoTipProps) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        openOnHover
        delay={200}
        closeDelay={100}
        aria-label={label}
        {...rest}
        className={cn(
          // 44 px to press, but no taller than the line of words it stands in
          "-my-3 inline-grid size-target shrink-0 cursor-pointer place-items-center rounded-control align-middle",
          "text-quiet hover:text-ink data-[popup-open]:text-ink",
          focusRing,
          className,
        )}
      >
        <Icon name="info" size={18} />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} collisionPadding={popupPadding} className={popupLayer}>
          <BasePopover.Popup
            data-app={app}
            aria-label={label}
            className={cn(popupSurface, popupMove, "max-w-[min(18rem,var(--available-width))] px-4 py-3")}
          >
            <BasePopover.Description render={<div />}>{children}</BasePopover.Description>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
