import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ReactElement, ReactNode } from "react";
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

const dialogWindow = cn(
  "w-full max-w-120 rounded-3xl bg-paper p-8 text-ink dark:border dark:border-line",
  "transition-[opacity,transform] duration-280 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
  "motion-safe:data-[starting-style]:translate-y-2 motion-safe:data-[starting-style]:opacity-0",
  "motion-safe:data-[ending-style]:translate-y-2 motion-safe:data-[ending-style]:opacity-0",
);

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
        <BaseDialog.Backdrop
          className={cn(
            "fixed inset-0 bg-black/50 dark:bg-black/70",
            "transition-opacity duration-280 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            "motion-safe:data-[starting-style]:opacity-0 motion-safe:data-[ending-style]:opacity-0",
          )}
        />
        <BaseDialog.Viewport className="fixed inset-0 grid place-items-center overflow-y-auto p-4">
          <BaseDialog.Popup data-app={app} className={cn(dialogWindow, className)}>
            <BaseDialog.Title className="text-[28px]/[1.15] font-extrabold text-ink">
              {title}
            </BaseDialog.Title>
            {description && (
              <BaseDialog.Description className="mt-4 text-base text-quiet">
                {description}
              </BaseDialog.Description>
            )}
            {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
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
