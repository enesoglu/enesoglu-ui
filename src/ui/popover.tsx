"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { popupMove, popupPadding, type PopupAlign, type PopupSide } from "../lib/popup";
import { popupLayer, popupSurface } from "../lib/styles";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { CloseButton } from "./close-button";

/**
 * A small surface beside what opened it, for a few controls or a few words.
 * Paper on a 1 px `line` border, radius 14 px, 20 px inside; the title is
 * 20 px 800. The page behind stays usable: a press outside or Escape closes
 * it and focus returns to the trigger. It turns to the other side when there
 * is no room.
 */

export interface PopoverProps extends Omit<ComponentProps<"div">, "title" | "children" | "className"> {
  /** The element that opens the popover, usually a button. */
  trigger?: ReactElement;
  /** Title, 20 px 800. Without one, pass `aria-label`. */
  title?: ReactNode;
  /** Words under the title, 16 px quiet. */
  description?: ReactNode;
  /** The content. */
  children?: ReactNode;
  /** Edge of the trigger it stands on. */
  side?: PopupSide;
  /** Where along that edge. */
  align?: PopupAlign;
  /** Open state, controlled. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Name of a cross in the corner, such as "Close". There is no cross without it. */
  closeLabel?: string;
  /** No space around the content, for a list or a calendar that brings its own. */
  flush?: boolean;
  /** What gets focus when it opens; the first control without it. */
  initialFocus?: BasePopover.Popup.Props["initialFocus"];
  /** What gets focus when it closes; the trigger without it. */
  finalFocus?: BasePopover.Popup.Props["finalFocus"];
  /** Element to stand beside, when that is not the trigger. */
  anchor?: BasePopover.Positioner.Props["anchor"];
  /** App colour of the popover, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

export function Popover({
  trigger,
  title,
  description,
  children,
  side = "bottom",
  align = "start",
  open,
  defaultOpen,
  onOpenChange,
  closeLabel,
  flush = false,
  anchor,
  className,
  ...rest
}: PopoverProps) {
  return (
    <BasePopover.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger !== undefined && <BasePopover.Trigger render={trigger} />}
      <BasePopover.Portal>
        <BasePopover.Positioner
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={popupPadding}
          anchor={anchor}
          className={popupLayer}
        >
          <BasePopover.Popup
            {...rest}
            className={cn(
              popupSurface,
              popupMove,
              "relative max-h-(--available-height) max-w-[min(24rem,var(--available-width))] overflow-y-auto",
              !flush && "p-5",
              className,
            )}
          >
            {title && (
              <BasePopover.Title className={cn("text-xl/6 font-extrabold tracking-[-0.02em]", closeLabel && "pe-10")}>
                {title}
              </BasePopover.Title>
            )}
            {description && (
              <BasePopover.Description className={cn("text-quiet", title ? "mt-2" : closeLabel && "pe-10")}>
                {description}
              </BasePopover.Description>
            )}
            {children && (title || description) ? <div className="mt-5">{children}</div> : children}
            {/* last, so that focus starts in the content */}
            {closeLabel && (
              <BasePopover.Close
                render={<CloseButton aria-label={closeLabel} className="absolute end-2.5 top-2.5" />}
              />
            )}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

/** A small button that closes the popover it sits in. */
export function PopoverClose({ kind = "secondary", size = "small", ...props }: ButtonProps) {
  return <BasePopover.Close render={<Button kind={kind} size={size} {...props} />} />;
}
