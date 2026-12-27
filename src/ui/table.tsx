"use client";

import { useCallback, useId, useState, type ComponentProps, type ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * A plain table: quiet 14 px headings, rows of 56 px with 1 px lines, no
 * boxes and no stripes. The heading of a row is 700. Figures are aligned to
 * the end with digits of one width.
 *
 * When it is wider than its place it scrolls sideways by itself, takes
 * keyboard focus for the arrow keys, and `pin` keeps the first column in view.
 */

export interface TableProps extends ComponentProps<"table"> {
  /** The name of the table, written above it. */
  caption: ReactNode;
  /** Keeps the caption for screen readers only, when a heading already says it. */
  captionHidden?: boolean;
}

export function Table({ caption, captionHidden = false, className, children, ...rest }: TableProps) {
  const captionId = useId();
  const [scrolls, setScrolls] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const watch = useCallback((box: HTMLDivElement | null) => {
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setScrolls(box.scrollWidth > box.clientWidth + 1));
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);
  return (
    // the padding gives the focus rings of the cells room inside the scrolling box
    <div
      ref={watch}
      onScroll={(event) => setScrolled(Math.abs(event.currentTarget.scrollLeft) > 8)}
      data-scrolled={scrolled || undefined}
      {...(scrolls && { tabIndex: 0, role: "region", "aria-labelledby": captionId })}
      className={cn("group/table relative -m-2 overflow-x-auto rounded-control p-2", focusRing, className)}
    >
      <table className="w-full border-separate border-spacing-0 text-start text-base text-ink" {...rest}>
        <caption id={captionId} className={captionHidden ? "sr-only" : "pb-2 text-start text-2xl/8 font-extrabold tracking-[-0.02em]"}>
          {captionHidden ? caption : <span className="sticky start-0 inline-block">{caption}</span>}
        </caption>
        {children}
      </table>
    </div>
  );
}

export type TableHeadProps = ComponentProps<"thead">;

export function TableHead(props: TableHeadProps) {
  return <thead {...props} />;
}

export type TableBodyProps = ComponentProps<"tbody">;

export function TableBody(props: TableBodyProps) {
  return <tbody {...props} />;
}

export type TableFootProps = ComponentProps<"tfoot">;

/** The totals, 700, without a line below. */
export function TableFoot({ className, ...rest }: TableFootProps) {
  return <tfoot className={cn("font-bold [&_:is(td,th)]:border-b-0", className)} {...rest} />;
}

export type TableRowProps = ComponentProps<"tr">;

export function TableRow(props: TableRowProps) {
  return <tr {...props} />;
}

export type TableAlign = "start" | "center" | "end";

interface CellLook {
  /** Where the content stands. Defaults to `start`, or `end` when `numeric`. */
  align?: TableAlign;
  /** Figures: aligned to the end, digits of one width, never broken over lines. */
  numeric?: boolean;
  /** Stays in view when the table scrolls sideways. For the first column. */
  pin?: boolean;
}

const aligned = { start: "text-start", center: "text-center", end: "text-end" };

const cellLook = ({ align, numeric, pin }: CellLook) =>
  cn(
    "border-b border-line px-3 py-3 first:ps-0 last:pe-0 md:px-4",
    aligned[align ?? (numeric ? "end" : "start")],
    numeric && "whitespace-nowrap tabular-nums",
    pin && "sticky start-0 z-1 bg-paper group-data-[scrolled]/table:border-e",
  );

export interface TableHeaderProps extends Omit<ComponentProps<"th">, "align">, CellLook {
  /** `col` heads a column in small quiet words, `row` names its row in 700. */
  scope?: "col" | "row";
}

export function TableHeader({ scope = "col", align, numeric, pin, className, ...rest }: TableHeaderProps) {
  return (
    <th
      scope={scope}
      className={cn(
        cellLook({ align, numeric, pin }),
        scope === "col" ? "h-target py-0 text-sm font-medium whitespace-nowrap text-quiet" : "h-row min-w-32 text-[17px]/6 font-bold",
        className,
      )}
      {...rest}
    />
  );
}

export interface TableCellProps extends Omit<ComponentProps<"td">, "align">, CellLook {}

export function TableCell({ align, numeric, pin, className, ...rest }: TableCellProps) {
  return <td className={cn("h-row", cellLook({ align, numeric, pin }), className)} {...rest} />;
}
