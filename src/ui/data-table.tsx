"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type TableAlign } from "./table";

/**
 * The table for rows of data: it sorts, selects and opens rows, and has a
 * look for loading, nothing and an error. The heading of a column is its sort
 * button and the arrow stands only on the sorted one. While rows are fetched
 * again the old ones stay and the dot hops in that heading.
 *
 * Sorting and selection work by themselves, or are held by the app through
 * `sort` and `selectedKeys`. With `manualSort` the rows keep the given order,
 * for a server that sorts.
 */

export interface DataTableSort {
  /** The `key` of the column. */
  column: string;
  direction: "ascending" | "descending";
}

export type SortValue = string | number | bigint | boolean | Date | null | undefined;

export interface DataTableColumn<Row> {
  /** Name of the column in `sort`. */
  key: string;
  /** Words of the heading. */
  header: ReactNode;
  /** What the cell shows. */
  cell: (row: Row) => ReactNode;
  /** What the column is sorted by. Without it the column cannot be sorted. */
  sortBy?: (row: Row) => SortValue;
  /** Where the content stands. */
  align?: TableAlign;
  /** Figures: aligned to the end, digits of one width. */
  numeric?: boolean;
  /** Classes for the cells of the column. */
  className?: string;
}

export interface DataTableWords {
  selectAll: string;
  selectRow: (name: string) => string;
  /** Beside the table; the number is how many rows are selected. */
  selected: (count: number) => string;
  loading: string;
  empty: string;
}

const english: DataTableWords = {
  selectAll: "Select all rows",
  selectRow: (name) => `Select ${name}`,
  selected: (count) => (count === 0 ? "None selected" : `${count} selected`),
  loading: "Loading",
  empty: "Nothing here yet",
};

export interface DataTableProps<Row> extends Omit<ComponentProps<"table">, "children" | "onSelect"> {
  /** The name of the table, written above it. */
  caption: ReactNode;
  /** Keeps the caption for screen readers only. */
  captionHidden?: boolean;
  /** The columns, in order. The first one names the row and stays in view. */
  columns: DataTableColumn<Row>[];
  /** The rows. */
  rows: Row[];
  /** What tells one row from another. */
  rowKey: (row: Row) => string;
  /** The row in words, for its checkbox. Defaults to its key. */
  rowName?: (row: Row) => string;
  /** The sorted column, held by the app; `null` for none. */
  sort?: DataTableSort | null;
  /** The column sorted at the start. */
  defaultSort?: DataTableSort;
  /** Called with the new sorting. */
  onSortChange?: (sort: DataTableSort) => void;
  /** Leaves the order of the rows to the app. */
  manualSort?: boolean;
  /** Language of the alphabet for sorting, such as `tr`. */
  locale?: string;
  /** Puts a checkbox before every row. */
  selectable?: boolean;
  /** Keys of the selected rows, held by the app. */
  selectedKeys?: string[];
  /** Keys of the rows selected at the start. */
  defaultSelectedKeys?: string[];
  /** Called with the keys after a change. */
  onSelectedKeysChange?: (keys: string[]) => void;
  /** Buttons for the selected rows, above the table. */
  selectionActions?: (keys: string[]) => ReactNode;
  /** Opens a row: the name becomes a button and a press anywhere on the row counts. */
  onRowClick?: (row: Row) => void;
  /** Rows are on their way. */
  loading?: boolean;
  /** Shown when there are no rows. Defaults to `words.empty`. */
  empty?: ReactNode;
  /** What went wrong, with a way to try again. */
  error?: ReactNode;
  /** The fixed words, for another language. */
  words?: Partial<DataTableWords>;
}

/** Empty values come last in both directions. */
function compare(a: SortValue, b: SortValue, direction: DataTableSort["direction"], collator: Intl.Collator) {
  const missing = (value: SortValue) => value === null || value === undefined || value === "" || Number.isNaN(value);
  if (missing(a) || missing(b)) return Number(missing(a)) - Number(missing(b));
  const order = typeof a === "string" && typeof b === "string" ? collator.compare(a, b) : a! < b! ? -1 : a! > b! ? 1 : 0;
  return direction === "ascending" ? order : -order;
}

function RowCheckbox(props: ComponentProps<typeof BaseCheckbox.Root>) {
  return (
    // the label makes the whole 44 px pressable
    <label className="flex size-target cursor-pointer items-center">
      <BaseCheckbox.Root
        {...props}
        className={cn(
          "group/check grid size-6 shrink-0 place-items-center rounded-mark border-2 border-edge bg-paper text-on-accent",
          focusRing,
          "data-[checked]:border-transparent data-[checked]:bg-accent",
          "data-[indeterminate]:border-transparent data-[indeterminate]:bg-accent",
        )}
      >
        <BaseCheckbox.Indicator>
          <Icon name="check" size={16} strokeWidth={2.6} className="group-data-[indeterminate]/check:hidden" />
          <Icon name="minus" size={16} strokeWidth={2.6} className="hidden group-data-[indeterminate]/check:block" />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
    </label>
  );
}

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  rowName = rowKey,
  sort: heldSort,
  defaultSort,
  onSortChange,
  manualSort = false,
  locale,
  selectable = false,
  selectedKeys: heldKeys,
  defaultSelectedKeys = [],
  onSelectedKeysChange,
  selectionActions,
  onRowClick,
  loading = false,
  empty,
  error,
  words,
  className,
  ...rest
}: DataTableProps<Row>) {
  const [ownSort, setOwnSort] = useState<DataTableSort | null>(defaultSort ?? null);
  const [ownKeys, setOwnKeys] = useState(defaultSelectedKeys);
  const say = { ...english, ...words };
  const sort = heldSort === undefined ? ownSort : heldSort;
  const selected = heldKeys ?? ownKeys;

  const sortBy = !manualSort && sort ? columns.find((column) => column.key === sort.column)?.sortBy : undefined;
  let shown = rows;
  if (sort && sortBy) {
    const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
    shown = [...rows].sort((a, b) => compare(sortBy(a), sortBy(b), sort.direction, collator));
  }

  const changeSort = (column: string) => {
    const next: DataTableSort = {
      column,
      direction: sort?.column === column && sort.direction === "ascending" ? "descending" : "ascending",
    };
    setOwnSort(next);
    onSortChange?.(next);
  };
  const select = (keys: string[]) => {
    setOwnKeys(keys);
    onSelectedKeysChange?.(keys);
  };

  const keys = rows.map(rowKey);
  const chosen = keys.filter((key) => selected.includes(key));
  const all = keys.length > 0 && chosen.length === keys.length;
  const selectAll = () => {
    // rows on other pages keep their choice
    const elsewhere = selected.filter((key) => !keys.includes(key));
    select(all ? elsewhere : [...elsewhere, ...keys]);
  };

  const pressRow = (event: MouseEvent, row: Row) => {
    const control = (event.target as Element).closest("a, button, input, label, select, textarea, [role=checkbox]");
    if (control || window.getSelection()?.toString()) return;
    onRowClick?.(row);
  };

  const span = columns.length + Number(selectable) + Number(Boolean(onRowClick));
  const refetching = loading && rows.length > 0;
  const waitingColumn = sort?.column ?? columns[0]?.key;
  // the name column stands behind the pinned checkboxes
  const behindCheckbox = selectable ? { insetInlineStart: "3.25rem" } : undefined;

  return (
    <div className={className}>
      <p role="status" className="sr-only">
        {loading ? say.loading : ""}
      </p>
      {selectable && (
        <div className="mb-2 flex min-h-target flex-wrap items-center gap-x-6 gap-y-2">
          <p role="status" className={cn("text-base", selected.length > 0 ? "font-bold text-ink" : "text-quiet")}>
            {say.selected(selected.length)}
          </p>
          {selected.length > 0 && selectionActions?.(selected)}
        </div>
      )}
      <Table aria-busy={loading || undefined} {...rest}>
        <TableHead>
          <TableRow>
            {selectable && (
              <TableCell pin className="h-target w-13 min-w-13 border-e-0! py-0 pe-0">
                <RowCheckbox
                  aria-label={say.selectAll}
                  checked={all}
                  indeterminate={chosen.length > 0 && !all}
                  disabled={keys.length === 0}
                  onCheckedChange={selectAll}
                />
              </TableCell>
            )}
            {columns.map((column, index) => {
              const direction = sort?.column === column.key ? sort.direction : undefined;
              const waiting = refetching && column.key === waitingColumn;
              const mark = waiting ? (
                <Dot size={7} hop tone="current" className="mx-1" />
              ) : (
                <Icon
                  name={direction === "descending" ? "arrow-down" : "arrow-up"}
                  size={15}
                  className={cn(!direction && "opacity-0 group-hover/sort:opacity-100 group-focus-visible/sort:opacity-100")}
                />
              );
              return (
                <TableHeader
                  key={column.key}
                  pin={index === 0}
                  style={index === 0 ? behindCheckbox : undefined}
                  align={column.align}
                  numeric={column.numeric}
                  aria-sort={column.sortBy ? (direction ?? "none") : undefined}
                >
                  {column.sortBy ? (
                    <button
                      type="button"
                      onClick={() => changeSort(column.key)}
                      className={cn(
                        "group/sort inline-flex min-h-target min-w-target cursor-pointer items-center gap-1 rounded-item hover:text-ink",
                        // the arrow stands on the inner side, so the words keep the edge of the column
                        (column.numeric || column.align === "end") && "flex-row-reverse",
                        direction && "font-bold text-ink",
                        focusRing,
                      )}
                    >
                      {column.header}
                      {mark}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      {column.header}
                      {waiting && mark}
                    </span>
                  )}
                </TableHeader>
              );
            })}
            {onRowClick && <TableCell className="h-target w-8 py-0" />}
          </TableRow>
        </TableHead>
        <TableBody>
          {error ? (
            <TableRow>
              <TableCell colSpan={span}>
                <div role="alert" className="flex min-h-target flex-wrap items-center gap-x-4 gap-y-2">
                  <Icon name="alert" size={20} className="text-error" />
                  {error}
                </div>
              </TableCell>
            </TableRow>
          ) : loading && rows.length === 0 ? (
            [70, 45, 60, 40].map((width) => (
              <TableRow key={width} aria-hidden="true">
                {Array.from({ length: span }, (_, index) => (
                  <TableCell key={index}>
                    {index < columns.length && (
                      <span
                        className={cn("block h-3 rounded-full bg-line", columns[index].numeric && "ms-auto")}
                        style={{ width: `${index === 0 ? width : 50}%` }}
                      />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={span} className="h-row-tall text-quiet">
                {empty ?? say.empty}
              </TableCell>
            </TableRow>
          ) : null}
          {shown.map((row) => {
            const key = rowKey(row);
            return (
              <TableRow
                key={key}
                onClick={onRowClick && ((event) => pressRow(event, row))}
                className={cn(onRowClick && "group/row cursor-pointer")}
              >
                {selectable && (
                  <TableCell pin className="w-13 min-w-13 border-e-0! py-0 pe-0">
                    <RowCheckbox
                      aria-label={say.selectRow(rowName(row))}
                      checked={selected.includes(key)}
                      onCheckedChange={(checked) =>
                        select(checked ? [...selected, key] : selected.filter((other) => other !== key))
                      }
                    />
                  </TableCell>
                )}
                {columns.map((column, index) =>
                  index === 0 ? (
                    <TableHeader
                      key={column.key}
                      scope="row"
                      pin
                      style={behindCheckbox}
                      align={column.align}
                      numeric={column.numeric}
                      className={cn(onRowClick && "py-1.5!", column.className)}
                    >
                      {onRowClick ? (
                        <button
                          type="button"
                          onClick={() => onRowClick(row)}
                          className={cn("min-h-target min-w-target cursor-pointer rounded-item text-start break-words", focusRing)}
                        >
                          {column.cell(row)}
                        </button>
                      ) : (
                        column.cell(row)
                      )}
                    </TableHeader>
                  ) : (
                    <TableCell key={column.key} align={column.align} numeric={column.numeric} className={column.className}>
                      {column.cell(row)}
                    </TableCell>
                  ),
                )}
                {onRowClick && (
                  <TableCell className="w-8">
                    <Icon name="right" size={18} className="text-quiet group-hover/row:text-ink rtl:-scale-x-100" />
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
