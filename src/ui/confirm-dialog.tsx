"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, useState, type ReactElement, type ReactNode } from "react";
import {
  windowActions,
  windowBackdrop,
  windowSurface,
  windowText,
  windowTitle,
  windowViewport,
} from "../lib/styles";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Status } from "./status";

/**
 * A question that stops everything else until it is answered. It looks like
 * the dialog and stands above every other window, menu and popover. A press
 * outside does not close it, Escape means no. When something is destroyed,
 * focus starts on the harmless answer. While the work runs the button shows
 * the hopping dot and the window stays; if it fails, it says so and can be
 * tried again.
 */

export interface ConfirmDialogProps {
  /** The element that asks the question. Leave it out and use `open` when a menu asks. */
  trigger?: ReactElement;
  /** The question, 28 px 800: "Delete this receipt?" */
  title: ReactNode;
  /** What will happen, in one or two sentences. */
  description?: ReactNode;
  /** Extra content between the words and the buttons, such as a list of what is lost. */
  children?: ReactNode;
  /** The answer that does it. Name the action, never "OK". */
  confirmLabel: ReactNode;
  /** The answer that changes nothing. */
  cancelLabel?: ReactNode;
  /** Outlines the action in the error colour and starts focus on the other answer. */
  destructive?: boolean;
  /** Does it. Return a promise and the window waits for it; it stays open when the promise fails. */
  onConfirm: () => unknown;
  /** Words shown when the promise fails, or a function that makes them from the error. */
  failedLabel?: ReactNode | ((error: unknown) => ReactNode);
  /** Open state, controlled. */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** What gets focus when it closes; what opened it without it. */
  finalFocus?: AlertDialog.Popup.Props["finalFocus"];
  /** App colour of the window, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | undefined)?.then === "function";

export function ConfirmDialog({
  trigger,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  failedLabel = "That did not work. Try again.",
  open: controlled,
  onOpenChange,
  finalFocus,
  className,
  "data-app": app,
}: ConfirmDialogProps) {
  const [inner, setInner] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<{ error: unknown }>();
  const cancel = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);

  const change = (next: boolean) => {
    setInner(next);
    setFailed(undefined);
    onOpenChange?.(next);
  };

  const answer = async () => {
    setFailed(undefined);
    try {
      const result = onConfirm();
      if (isPromise(result)) {
        setBusy(true);
        await result;
      }
      change(false);
    } catch (error) {
      setFailed({ error });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog.Root
      open={controlled ?? inner}
      onOpenChange={(next, details) => {
        // the work cannot be called back, so the window waits for it
        if (busy) details.cancel();
        else change(next);
      }}
    >
      {trigger !== undefined && <AlertDialog.Trigger render={trigger} />}
      <AlertDialog.Portal>
        <AlertDialog.Backdrop forceRender className={cn(windowBackdrop, "z-popup!")} />
        <AlertDialog.Viewport className={cn(windowViewport, "z-popup! grid place-items-center p-4")}>
          <AlertDialog.Popup
            data-app={app}
            initialFocus={destructive ? cancel : confirm}
            finalFocus={finalFocus}
            className={cn(windowSurface, "max-w-120", className)}
          >
            <AlertDialog.Title className={cn(windowTitle, "break-words")}>{title}</AlertDialog.Title>
            {description && <AlertDialog.Description className={windowText}>{description}</AlertDialog.Description>}
            {children && <div className="mt-4">{children}</div>}
            {failed && (
              <Status kind="error" className="mt-6">
                {typeof failedLabel === "function" ? failedLabel(failed.error) : failedLabel}
              </Status>
            )}
            <div className={windowActions}>
              <Button
                ref={confirm}
                kind={destructive ? "destructive" : "primary"}
                busy={busy}
                onClick={answer}
                className="max-sm:w-full"
              >
                {confirmLabel}
              </Button>
              <AlertDialog.Close
                render={
                  <Button ref={cancel} kind="secondary" disabled={busy} className="max-sm:w-full">
                    {cancelLabel}
                  </Button>
                }
              />
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
