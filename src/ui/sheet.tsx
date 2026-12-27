"use client";

import { Drawer } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
import {
  sheetSurface,
  windowActions,
  windowBackdrop,
  windowText,
  windowTitle,
  windowViewport,
} from "../lib/styles";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

/**
 * A sheet: the same see-through layer as the dialog, but the window rises
 * from the bottom edge, flat against it, rounded 24 px on top only. A swipe
 * down closes it; focus comes back to what opened it.
 */

export interface SheetProps {
  /** The element that opens the sheet, usually a button. */
  trigger?: ReactElement;
  /** Sheet title, 28 px 800. */
  title: ReactNode;
  /** Words under the title, 16 px quiet. */
  description?: ReactNode;
  /** Extra content below the words, usually the buttons. */
  children?: ReactNode;
  /** Open state, controlled. */
  open?: boolean;
  /** Called when the sheet opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** App colour of the window, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

export function Sheet({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  className,
  "data-app": app,
}: SheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      {trigger !== undefined && <Drawer.Trigger render={trigger} />}
      <Drawer.Portal>
        <Drawer.Backdrop className={windowBackdrop} />
        <Drawer.Viewport className={cn(windowViewport, "grid items-end")}>
          <Drawer.Popup data-app={app} className={cn(sheetSurface, "mx-auto max-w-160", className)}>
            <Drawer.Title className={windowTitle}>{title}</Drawer.Title>
            {description && (
              <Drawer.Description className={windowText}>
                {description}
              </Drawer.Description>
            )}
            {children && <div className={windowActions}>{children}</div>}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** A button that closes the sheet it sits in. */
export function SheetClose({ kind = "secondary", ...props }: ButtonProps) {
  return <Drawer.Close render={<Button kind={kind} {...props} />} />;
}
