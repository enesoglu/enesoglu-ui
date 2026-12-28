"use client";

import { Icon } from "../brand/icon";
import { disabledControl, focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * Walking through many pages: first and last as arrows at the ends, the
 * words for one step, and the numbers of the pages between, the current
 * one bold ink behind the dot. On a phone the row gives way to one line:
 * the page it is on, between two arrows. With `hrefFor` the pages are
 * links; with `onPageChange` they are buttons.
 */

export interface PaginationProps {
  /** The page being shown. */
  page: number;
  /** How many pages there are. */
  pageCount: number;
  /** Called with the page walked to. The pages become buttons. */
  onPageChange?: (page: number) => void;
  /** The address of a page. The pages become links. */
  hrefFor?: (page: number) => string;
  /** Names the row for screen readers; every row on a page needs its own. */
  label?: string;
  /** The name of the arrow to the first page. */
  firstLabel?: string;
  /** The words for one page back. */
  previousLabel?: string;
  /** The words for one page forward. */
  nextLabel?: string;
  /** The name of the arrow to the last page. */
  lastLabel?: string;
  /** The line on a phone, given the page it is on and how many there are. */
  pageOf?: (page: number, pageCount: number) => string;
}

const pageClass =
  "inline-flex min-h-target min-w-target items-center justify-center gap-2 rounded-control text-base";
const quiet = cn("cursor-pointer font-medium text-quiet hover:text-ink", focusRing, disabledControl);
const off = cn("cursor-default font-medium", disabledControl);

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** The numbers drawn: all when they fit, else the ends and the pages around the current one. */
function shownPages(page: number, count: number): (number | "gap")[] {
  if (count <= 7) return range(1, count);
  if (page <= 3) return [...range(1, 5), "gap", count];
  if (page >= count - 2) return [1, "gap", ...range(count - 4, count)];
  return [1, "gap", ...range(page - 1, page + 1), "gap", count];
}

/** The four arrows at the ends: a link when the page has an address, a still arrow when it does not. */
function Arrow({
  name,
  text,
  page,
  disabled,
  pagination,
}: {
  name: "first" | "left" | "right" | "last";
  text: string;
  page: number;
  disabled: boolean;
  pagination: Pick<PaginationProps, "hrefFor" | "onPageChange">;
}) {
  const shared = { "aria-label": text, className: cn(pageClass, "px-3", disabled ? off : quiet) };
  if (disabled || pagination.hrefFor === undefined) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => pagination.onPageChange?.(page)}
        {...shared}
      >
        <Icon name={name} size={20} />
      </button>
    );
  }
  return (
    <a href={pagination.hrefFor(page)} {...shared}>
      <Icon name={name} size={20} />
    </a>
  );
}

function NumberPage({
  page,
  current,
  pagination,
}: {
  page: number;
  current: boolean;
  pagination: Pick<PaginationProps, "hrefFor" | "onPageChange">;
}) {
  const className = cn(pageClass, current ? cn("cursor-pointer font-extrabold text-ink", focusRing) : quiet);
  const words = (
    <>
      {current && <Dot />}
      {page}
    </>
  );
  return pagination.hrefFor !== undefined ? (
    <a href={pagination.hrefFor(page)} aria-current={current ? "page" : undefined} className={className}>
      {words}
    </a>
  ) : (
    <button
      type="button"
      aria-current={current ? "page" : undefined}
      onClick={() => pagination.onPageChange?.(page)}
      className={className}
    >
      {words}
    </button>
  );
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  hrefFor,
  label = "Pages",
  firstLabel = "First",
  previousLabel = "Previous",
  nextLabel = "Next",
  lastLabel = "Last",
  pageOf = (page, pageCount) => `Page ${page} of ${pageCount}`,
}: PaginationProps) {
  if (pageCount <= 1) return null;
  const pagination = { onPageChange, hrefFor };
  const first = page === 1;
  const last = page === pageCount;
  const noNext = page >= pageCount;
  const words = (text: string, name: "first" | "left" | "right" | "last", page: number, disabled: boolean) => (
    <Arrow name={name} text={text} page={page} disabled={disabled} pagination={pagination} />
  );
  return (
    <nav aria-label={label}>
      {/* on a phone: the page it is on, between two arrows */}
      <div className="flex items-center justify-between md:hidden">
        {words(previousLabel, "left", page - 1, first)}
        <span className="px-4 text-base font-medium text-ink">{pageOf(page, pageCount)}</span>
        {words(nextLabel, "right", page + 1, noNext)}
      </div>
      {/* from a tablet on: first and last, one step, and the numbers */}
      <ol className="hidden flex-wrap items-center justify-center gap-x-1 md:flex">
        <li>{words(firstLabel, "first", 1, first)}</li>
        <li>{words(previousLabel, "left", page - 1, first)}</li>
        {shownPages(page, pageCount).map((shown, index) =>
          shown === "gap" ? (
            <li key={index} aria-hidden="true" className="px-1 text-quiet select-none">
              …
            </li>
          ) : (
            <li key={shown}>
              <NumberPage page={shown} current={shown === page} pagination={pagination} />
            </li>
          ),
        )}
        <li>{words(nextLabel, "right", page + 1, noNext)}</li>
        <li>{words(lastLabel, "last", pageCount, last)}</li>
      </ol>
    </nav>
  );
}
