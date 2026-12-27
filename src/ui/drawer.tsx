"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
import { windowBackdrop, windowTitle, windowViewport } from "../lib/styles";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { CloseButton } from "./close-button";

/**
 * A window that stands on the side of the screen from top to bottom, for
 * filters or the details of one row. 448 px wide, rounded 24 px towards the
 * page; on a phone a strip of the page stays visible. The title and the
 * buttons keep their place while the content scrolls between two 1 px lines.
 * It follows a swipe to its edge; focus comes back to what opened it.
 */

export interface DrawerProps {
  /** The element that opens the drawer, usually a button. */
  trigger?: ReactElement;
  /** Title, 28 px 800. It stays at the top. */
  title: ReactNode;
  /** Words under the title, 16 px quiet. */
  description?: ReactNode;
  /** The content; it scrolls when it is long. */
  children?: ReactNode;
  /** Buttons that stay at the bottom. */
  actions?: ReactNode;
  /** The edge it stands on, in reading direction. `end` is the right in English. */
  side?: "start" | "end";
  /** `wide` is 640 px. */
  size?: "default" | "wide";
  /** Name of the cross. */
  closeLabel?: string;
  /** Open state, controlled. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when the drawer opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** What gets focus when it opens; the window itself without it. */
  initialFocus?: BaseDrawer.Popup.Props["initialFocus"];
  /** What gets focus when it closes; what opened it without it. */
  finalFocus?: BaseDrawer.Popup.Props["finalFocus"];
  /** App colour of the window, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

const offRight = "motion-safe:data-[starting-style]:translate-x-full motion-safe:data-[ending-style]:translate-x-full";
const offLeft = "motion-safe:data-[starting-style]:-translate-x-full motion-safe:data-[ending-style]:-translate-x-full";

export function Drawer({
  trigger,
  title,
  description,
  children,
  actions,
  side = "end",
  size = "default",
  closeLabel = "Close",
  open,
  defaultOpen,
  onOpenChange,
  initialFocus,
  finalFocus,
  className,
  "data-app": app,
}: DrawerProps) {
  const right = (side === "end") === (useDirection() === "ltr");
  return (
    <BaseDrawer.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      swipeDirection={right ? "right" : "left"}
    >
      {trigger !== undefined && <BaseDrawer.Trigger render={trigger} />}
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={windowBackdrop} />
        <BaseDrawer.Viewport className={cn(windowViewport, "flex overflow-hidden!", side === "end" && "justify-end")}>
          <BaseDrawer.Popup
            data-app={app}
            initialFocus={initialFocus}
            finalFocus={finalFocus}
            className={cn(
              "flex h-dvh w-[calc(100%-2.5rem)] flex-col bg-paper text-ink outline-none dark:border-line",
              // the popup scrolls, not a part of it, so that the arrow keys work wherever focus is
              "overflow-y-auto overscroll-contain",
              side === "end" ? "rounded-s-window dark:border-s" : "rounded-e-window dark:border-e",
              size === "wide" ? "max-w-160" : "max-w-112",
              "translate-x-(--drawer-swipe-movement-x) transition-[translate] duration-row ease-brand data-[swiping]:duration-0",
              right ? offRight : offLeft,
              className,
            )}
          >
            <div className="sticky top-0 z-1 flex shrink-0 items-start gap-4 border-b border-line bg-paper py-5 ps-8 pe-5 max-sm:ps-5">
              <div className="min-w-0 flex-1 py-1.5">
                <BaseDrawer.Title className={cn(windowTitle, "break-words")}>{title}</BaseDrawer.Title>
                {description && (
                  <BaseDrawer.Description className="mt-2 text-base text-quiet">{description}</BaseDrawer.Description>
                )}
              </div>
              <BaseDrawer.Close render={<CloseButton aria-label={closeLabel} />} />
            </div>
            <BaseDrawer.Content className="flex-1 px-8 py-6 max-sm:px-5">{children}</BaseDrawer.Content>
            {actions && (
              <div className="sticky bottom-0 z-1 flex shrink-0 flex-wrap gap-3 border-t border-line bg-paper px-8 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-sm:px-5">
                {actions}
              </div>
            )}
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
}

/** A button that closes the drawer it sits in. */
export function DrawerClose({ kind = "secondary", ...props }: ButtonProps) {
  return <BaseDrawer.Close render={<Button kind={kind} {...props} />} />;
}
