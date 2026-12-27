"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ReactElement, ReactNode } from "react";
import {
  windowActions,
  windowBackdrop,
  windowSurface,
  windowText,
  windowTitle,
  windowViewport,
} from "../lib/styles";
import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

/**
 * The see-through layer behind a dialog is the only pure black on the page:
 * half the page in the light theme, 70 % in the dark. The window is paper,
 * radius 24 px, at most 480 px wide with 32 px inside; the title is 28 px 800,
 * the words below 16 px quiet. Escape and a press outside close it; focus
 * comes back to what opened it.
 */

export interface DialogProps {
  /** The element that opens the dialog, usually a button. */
  trigger?: ReactElement;
  /** Window title, 28 px 800. */
  title: ReactNode;
  /** Words under the title, 16 px quiet. */
  description?: ReactNode;
  /** Extra content below the words, usually the buttons. */
  children?: ReactNode;
  /** Open state, controlled. */
  open?: boolean;
  /** Called when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** App colour of the window, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

export function Dialog({
  trigger,
  title,
  description,
  children,
  open,
  onOpenChange,
  className,
  "data-app": app,
}: DialogProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger !== undefined && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={windowBackdrop} />
        <BaseDialog.Viewport className={cn(windowViewport, "grid place-items-center p-4")}>
          <BaseDialog.Popup data-app={app} className={cn(windowSurface, "max-w-120", className)}>
            <BaseDialog.Title className={windowTitle}>{title}</BaseDialog.Title>
            {description && (
              <BaseDialog.Description className={windowText}>
                {description}
              </BaseDialog.Description>
            )}
            {children && <div className={windowActions}>{children}</div>}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/** A button that closes the dialog it sits in. */
export function DialogClose({ kind = "secondary", ...props }: ButtonProps) {
  return <BaseDialog.Close render={<Button kind={kind} {...props} />} />;
}
