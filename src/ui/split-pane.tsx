"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { Tabs } from "./tabs";

/**
 * Two panes side by side with a 1 px line between them: the code and the
 * print of an editor, the list and its details. The line carries a 44 px
 * invisible grip that grows to 2 px ink when pointed at or focused; it is
 * dragged with the pointer or walked with the arrow keys, Home and End,
 * and Enter folds the first pane away and brings it back. The size is a
 * share of the row, so the page is drawn whole before any measuring. On a
 * phone the panes become tabs. Both panes stay on the page all the time, so
 * nothing typed is lost when the screen turns or the tab changes.
 */

export interface SplitPaneProps {
  /** Words for the two panes: they name the panes, and the tabs on a phone. */
  labels: [string, string];
  /** Where the line stands at the start: the share of the first pane, 0 to 100. */
  defaultSize?: number;
  /** The smallest share of the first pane. */
  min?: number;
  /** The largest share of the first pane. */
  max?: number;
  /** The share of the first pane, held by the app. */
  size?: number;
  /** Called with every share the line is set to, so the app can store it. */
  onResize?: (size: number) => void;
  /** The two panes. */
  children: [ReactNode, ReactNode];
  /** Classes for the whole pane. */
  className?: string;
}

const wideQuery = "(min-width: 768px)";

/** Whether the screen is wide enough for two panes; a server or a browser without the API draws the wide way. */
function useWide() {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof matchMedia === "undefined") return () => {};
      const media = matchMedia(wideQuery);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => (typeof matchMedia === "undefined" ? true : matchMedia(wideQuery).matches),
    () => true,
  );
}

export function SplitPane({
  labels,
  defaultSize = 50,
  min = 0,
  max = 100,
  size,
  onResize,
  children,
  className,
}: SplitPaneProps) {
  const rtl = useDirection() === "rtl";
  const box = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultSize);
  const [dragging, setDragging] = useState(false);
  const [tab, setTab] = useState("first");
  const wide = useWide();
  const folded = useRef<number | undefined>(undefined);
  const at = Math.min(max, Math.max(min, size ?? own));

  const set = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    setOwn(clamped);
    onResize?.(clamped);
  };

  const keys = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (at > min) {
        folded.current = at;
        set(min);
      } else {
        set(folded.current ?? defaultSize);
      }
      return;
    }
    const grow = rtl ? "ArrowLeft" : "ArrowRight";
    const shrink = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key !== grow && event.key !== shrink && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    if (event.key === "Home") set(min);
    else if (event.key === "End") set(max);
    else set(at + (event.key === grow ? 2 : -2));
  };

  const move = (clientX: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const along = rtl ? rect.right - clientX : clientX - rect.left;
    set((along / rect.width) * 100);
  };

  // one tree for both widths: another one would build the panes anew
  const pane = (value: string, label: string) =>
    wide
      ? { "aria-label": label }
      : { "aria-label": label, role: "tabpanel", tabIndex: 0, hidden: tab !== value };

  return (
    <div ref={box} className={cn(wide && "relative flex h-full min-h-44 w-full overflow-x-clip", className)}>
      {!wide && (
        <Tabs
          aria-label={`${labels[0]} and ${labels[1]}`}
          items={[
            { value: "first", label: labels[0] },
            { value: "second", label: labels[1] },
          ]}
          value={tab}
          onValueChange={setTab}
        />
      )}
      <section
        {...pane("first", labels[0])}
        className={wide ? "min-h-0 min-w-0 overflow-auto" : "mt-6"}
        style={wide ? { width: `${at}%` } : undefined}
      >
        {children[0]}
      </section>
      {wide && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={`${labels[0]} size`}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={Math.round(at)}
          tabIndex={0}
          data-dragging={dragging || undefined}
          onKeyDown={keys}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          onPointerMove={(event) => dragging && move(event.clientX)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="group relative z-1 -mx-[22px] w-11 shrink-0 cursor-col-resize touch-none"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 start-1/2 -translate-x-1/2 w-px bg-line",
              "transition-[width,background-color] duration-press ease-brand motion-reduce:transition-none",
              "group-hover:w-0.5 group-hover:bg-ink group-focus-visible:w-0.5 group-focus-visible:bg-ink",
              "group-data-[dragging]:w-0.5 group-data-[dragging]:bg-ink",
            )}
          />
        </div>
      )}
      <section {...pane("second", labels[1])} className={wide ? "min-h-0 min-w-0 flex-1 overflow-auto" : "mt-6"}>
        {children[1]}
      </section>
    </div>
  );
}
