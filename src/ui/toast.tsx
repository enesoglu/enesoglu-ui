"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { CloseButton } from "./close-button";
import { Dot } from "./dot";

/**
 * A short answer to what somebody just did: saved, deleted, failed. Paper on
 * a 2 px `ink` border like the secondary button, 2 px `error` when something
 * failed, so it needs no shadow to stand out. The dot of the app says done,
 * hopping it says still working. Toasts stand above each other at the bottom,
 * at the end of the line on a wide screen, at most three. They leave on their own, wait
 * while they are hovered or focused, and can be swiped away; an error stays
 * until it is closed.
 */

export type ToastKind = "ok" | "error" | "busy";

export interface ToastOptions {
  /** What happened, in a few words: "Receipt deleted". */
  title: ReactNode;
  /** One more sentence, if it helps. */
  description?: ReactNode;
  /** `ok` is a dot, `error` an alert, `busy` a hopping dot. */
  kind?: ToastKind;
  /** The one thing to do about it, such as Undo. It closes the toast. */
  action?: { label: ReactNode; onClick: () => void };
  /**
   * Milliseconds until it leaves, 0 for never. Without it: 5 seconds, 10 with
   * an action, and an error or a busy one stays.
   */
  timeout?: number;
  /** A toast with the same id is changed instead of added. */
  id?: string;
  /** Called when it leaves, for whatever reason. */
  onClose?: () => void;
}

const manager = BaseToast.createToastManager();

function toBase({ kind = "ok", action, timeout, onClose, ...words }: ToastOptions) {
  return {
    ...words,
    onClose,
    type: kind,
    timeout: timeout ?? (kind === "ok" ? (action ? 10_000 : 5_000) : 0),
    actionProps: action && { children: action.label, onClick: action.onClick },
  };
}

/** Shows toasts from anywhere, also outside React. One `<Toaster>` must be on the page. */
export const toast = {
  /** Shows one and returns its id. */
  add: (options: ToastOptions) => manager.add(toBase(options)),
  /** Replaces what a toast says. */
  update: (id: string, options: ToastOptions) =>
    // every key is there, so that nothing of the old words stays
    manager.update(id, { description: undefined, ...toBase(options) }),
  /** Closes one, or all without an id. */
  close: (id?: string) => manager.close(id),
  /** Busy until the promise ends, then the words for how it went. Returns the promise. */
  promise<T>(
    promise: Promise<T>,
    words: {
      busy: ToastOptions;
      ok: ToastOptions | ((value: T) => ToastOptions);
      error: ToastOptions | ((error: unknown) => ToastOptions);
    },
  ): Promise<T> {
    const id = toast.add({ kind: "busy", ...words.busy });
    promise.then(
      (value) => toast.update(id, typeof words.ok === "function" ? words.ok(value) : words.ok),
      (error: unknown) =>
        toast.update(id, { kind: "error", ...(typeof words.error === "function" ? words.error(error) : words.error) }),
    );
    return promise;
  },
};

export interface ToasterProps {
  /** Name of the region for screen readers. F6 goes there. */
  label?: string;
  /** Name of the cross on each toast. */
  closeLabel?: string;
  /** How many are shown at once; older ones wait behind. */
  limit?: number;
  /** App colour of the toasts, which are mounted outside the page's `data-app`. */
  "data-app"?: string;
  /** Classes for the region, for example to move it above a bar at the bottom. */
  className?: string;
}

/* Each toast hangs from the bottom of the region and moves up by the height of the newer ones. */
const place = [
  "absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))]",
  "[--y:calc(var(--toast-offset-y)*-1-var(--toast-index)*0.5rem+var(--toast-swipe-movement-y))]",
  "[transform:translate(var(--toast-swipe-movement-x),var(--y))]",
  "motion-safe:transition-[transform,opacity] motion-safe:duration-row motion-safe:ease-brand data-[swiping]:transition-none",
  "motion-safe:data-[starting-style]:opacity-0 motion-safe:data-[starting-style]:[transform:translateY(100%)]",
  "data-[ending-style]:opacity-0 data-[limited]:pointer-events-none data-[limited]:opacity-0",
  "motion-safe:data-[ending-style]:data-[swipe-direction=right]:[transform:translate(110%,var(--y))]",
  "motion-safe:data-[ending-style]:data-[swipe-direction=left]:[transform:translate(-110%,var(--y))]",
  "motion-safe:data-[ending-style]:data-[swipe-direction=down]:[transform:translateY(110%)]",
].join(" ");

const marks: Record<ToastKind, ReactNode> = {
  ok: <Dot size={12} />,
  busy: <Dot size={12} hop />,
  error: <Icon name="alert" size={20} className="text-error" />,
};

function List({ closeLabel }: { closeLabel: string }) {
  const { toasts, close } = BaseToast.useToastManager();
  return toasts.map((item) => {
    const kind = (item.type ?? "ok") as ToastKind;
    return (
      <BaseToast.Root
        key={item.id}
        toast={item}
        swipeDirection={["down", "left", "right"]}
        className={cn(
          place,
          "rounded-control border-2 bg-paper text-ink select-none",
          kind === "error" ? "border-error" : "border-ink",
          focusRing,
        )}
      >
        <BaseToast.Content className="flex items-start gap-1 py-1.5 ps-4 pe-1.5">
          <span className="me-2 grid h-target w-5 shrink-0 place-items-center">{marks[kind]}</span>
          <div className="min-w-0 flex-1 py-2.5 text-base/6">
            <BaseToast.Title render={<p />} className="font-bold break-words" />
            <BaseToast.Description className="break-words text-quiet" />
          </div>
          <BaseToast.Action
            onClick={() => close(item.id)}
            className={cn(
              "h-target shrink-0 cursor-pointer rounded-item px-3 text-base font-bold underline decoration-2 underline-offset-4",
              focusRing,
            )}
          />
          {/* Base UI hides the cross until a collapsed stack opens; here every toast is always in full view */}
          <BaseToast.Close aria-hidden={false} render={<CloseButton aria-label={closeLabel} />} />
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

/** Where the toasts appear. Put one at the root of the app. */
export function Toaster({
  label = "Messages",
  closeLabel = "Close",
  limit = 3,
  className,
  "data-app": app,
}: ToasterProps) {
  return (
    <BaseToast.Provider toastManager={manager} limit={limit}>
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label={label}
          data-app={app}
          className={cn(
            "fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-toast outline-none",
            "sm:start-auto sm:end-6 sm:bottom-6 sm:w-100",
            className,
          )}
        >
          <List closeLabel={closeLabel} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
