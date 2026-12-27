"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps, type KeyboardEvent } from "react";
import { Icon } from "../brand/icon";
import { addDays, addMonths, clampDay, formatDay, makeDay, monthOf, weekday } from "../lib/dates";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { IconButton } from "./icon-button";

/**
 * One month to pick a day from. The picked day stands in a dot of the app
 * colour, today has the small dot under it. Days are strings such as
 * `2026-12-24`, so no time zone can move them. A month always takes six rows:
 * nothing jumps when the next one comes.
 */

export interface CalendarProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** Controlled day, such as `2026-12-24`; `null` is none. */
  value?: string | null;
  /** Starting day. */
  defaultValue?: string | null;
  /** Called with the picked day. */
  onValueChange?: (value: string) => void;
  /** The month shown first when no day is picked, as any day of it. Today's month without it. */
  defaultMonth?: string;
  /** First day that can be picked. */
  min?: string;
  /** Last day that can be picked. */
  max?: string;
  /** Days in between that cannot be picked: a list, or a function that says so. */
  disabledDates?: string[] | ((day: string) => boolean);
  /** First day of the week; 0 is Sunday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Language of the months and weekdays. */
  locale?: Intl.LocalesArgument;
  /** Name of the arrow to the month before. */
  previousLabel?: string;
  /** Name of the arrow to the next month. */
  nextLabel?: string;
  /** Read after the date of today. */
  todayLabel?: string;
}

const never = () => () => {};
const localToday = () => {
  const now = new Date();
  return makeDay(now.getFullYear(), now.getMonth() + 1, now.getDate())!;
};
// a server knows no local day; the browser corrects it right after
const serverToday = () => new Date().toISOString().slice(0, 10);

/** True for a day outside the limits or among the days that are off. */
export function isDayOff(day: string, { min, max, disabledDates }: Pick<CalendarProps, "min" | "max" | "disabledDates">) {
  if ((min && day < min) || (max && day > max)) return true;
  return typeof disabledDates === "function" ? disabledDates(day) : (disabledDates?.includes(day) ?? false);
}

export function Calendar({
  value,
  defaultValue = null,
  onValueChange,
  defaultMonth,
  min,
  max,
  disabledDates,
  weekStartsOn = 1,
  locale = "en-GB",
  previousLabel = "Previous month",
  nextLabel = "Next month",
  todayLabel = "today",
  className,
  ...rest
}: CalendarProps) {
  const today = useSyncExternalStore(never, localToday, serverToday);
  const [own, setOwn] = useState(defaultValue);
  const picked = value === undefined ? own : value;
  // the day the arrow keys stand on; its month is the one on the screen
  const [walked, setWalked] = useState<string>();
  const [seen, setSeen] = useState(picked);
  if (picked !== seen) {
    // a new value from outside takes the calendar with it
    setSeen(picked);
    setWalked(undefined);
  }
  const current = walked ?? picked ?? clampDay(defaultMonth ?? today, min, max);
  const month = monthOf(current);
  const first = `${month}-01`;

  const titleId = useId();
  const grid = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [current]);

  const lead = (weekday(first) - weekStartsOn + 7) % 7;
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day - lead)),
  );

  const pick = (day: string) => {
    if (isDayOff(day, { min, max, disabledDates })) return;
    setWalked(day);
    setOwn(day);
    onValueChange?.(day);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const column = (weekday(current) - weekStartsOn + 7) % 7;
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
    const steps: Record<string, () => string> = {
      ArrowLeft: () => addDays(current, -forward),
      ArrowRight: () => addDays(current, forward),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -column),
      End: () => addDays(current, 6 - column),
      PageUp: () => addMonths(current, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(current, event.shiftKey ? 12 : 1),
    };
    const step = steps[event.key];
    if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const next = clampDay(step(), min, max);
    if (next === current) return;
    moveFocus.current = true;
    setWalked(next);
  };

  const turn = (count: number) => setWalked(clampDay(addMonths(current, count), min, max));
  const atStart = min !== undefined && monthOf(min) >= month;
  const atEnd = max !== undefined && monthOf(max) <= month;

  return (
    <div className={cn("w-fit text-ink", className)} {...rest}>
      <div className="flex items-center justify-between gap-2 ps-3">
        <p id={titleId} aria-live="polite" className="text-lg/6 font-extrabold tracking-[-0.02em]">
          {formatDay(first, locale, { month: "long", year: "numeric" })}
        </p>
        <div className="flex">
          <IconButton size="small" aria-label={previousLabel} disabled={atStart} onClick={() => turn(-1)}>
            <Icon name="left" size={18} className="rtl:rotate-180" />
          </IconButton>
          <IconButton size="small" aria-label={nextLabel} disabled={atEnd} onClick={() => turn(1)}>
            <Icon name="right" size={18} className="rtl:rotate-180" />
          </IconButton>
        </div>
      </div>
      <table ref={grid} role="grid" aria-labelledby={titleId} onKeyDown={onKeyDown} className="mt-1 border-collapse">
        <thead>
          <tr>
            {weeks[0].map((day) => (
              <th
                key={day}
                scope="col"
                abbr={formatDay(day, locale, { weekday: "long" })}
                className="h-9 w-target text-center text-sm font-normal text-quiet"
              >
                {formatDay(day, locale, { weekday: "short" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                if (monthOf(day) !== month) return <td key={day} className="size-target p-0" />;
                const chosen = day === picked;
                const off = isDayOff(day, { min, max, disabledDates });
                return (
                  <td key={day} role="gridcell" aria-selected={chosen} className="p-0">
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === current ? 0 : -1}
                      aria-disabled={off || undefined}
                      aria-current={day === today ? "date" : undefined}
                      aria-label={
                        formatDay(day, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
                        (day === today ? `, ${todayLabel}` : "")
                      }
                      onClick={() => pick(day)}
                      className={cn(
                        "relative grid size-target place-items-center rounded-full text-base",
                        // drawn inside, so it does not lie over the days beside it
                        "focus-visible:outline-3",
                        chosen
                          ? "bg-accent font-bold text-on-accent focus-visible:-outline-offset-6 focus-visible:outline-on-accent"
                          : cn("focus-visible:-outline-offset-3 focus-visible:outline-ink", off
                            ? "text-quiet line-through opacity-50"
                            : cn("hover:bg-line", day === today && "font-extrabold")),
                        off ? "cursor-not-allowed" : "cursor-pointer",
                      )}
                    >
                      {Number(day.slice(8))}
                      {day === today && <Dot size={6} tone={chosen ? "current" : "accent"} className="absolute inset-x-0 bottom-1 mx-auto" />}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
