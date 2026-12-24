import { Drawer } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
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

const panel = cn(
  "w-full max-w-160 rounded-t-3xl bg-paper p-8 text-ink dark:border dark:border-t dark:border-line",
  "transition-[opacity,transform] duration-280 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
  "motion-safe:data-[ending-style]:translate-y-full motion-safe:data-[ending-style]:opacity-0",
);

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
        <Drawer.Backdrop
          className={cn(
            "fixed inset-0 bg-black/50 dark:bg-black/70",
            "transition-opacity duration-280 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            "motion-safe:data-[starting-style]:opacity-0 motion-safe:data-[ending-style]:opacity-0",
          )}
        />
        <Drawer.Viewport className="fixed inset-0 grid items-end overflow-y-auto">
          <Drawer.Popup
            data-app={app}
            className={cn(
              panel,
              "mx-auto mb-0 motion-safe:data-[starting-style]:translate-y-full",
              className,
            )}
          >
            <Drawer.Title className="text-[28px]/[1.15] font-extrabold text-ink">
              {title}
            </Drawer.Title>
            {description && (
              <Drawer.Description className="mt-4 text-base text-quiet">
                {description}
              </Drawer.Description>
            )}
            {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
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
