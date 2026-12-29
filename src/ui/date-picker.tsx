"use client";

import { Popover } from "@base-ui/react/popover";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { flushSync } from "react-dom";
import { Icon } from "../brand/icon";
import { dayPattern, readDay, writeDay } from "../lib/dates";
import { fieldShell, fieldShellInput, focusRing, popupLayer, popupSurface } from "../lib/styles";
import { cn } from "../lib/utils";
import { Calendar, isDayOff, type CalendarProps } from "./calendar";
import { Field, type FieldWords } from "./field";

/**
 * A date to type or to pick. Typing takes any signs between the figures, or
 * none; the field writes the date the way of its language when it is left. The
 * form gets `2026-12-24`, whatever stands on the screen. The button opens the
 * calendar, and a picked day closes it.
 */

/** Why a typed date is not taken: it is no date, out of the limits, or a day that is off. */
export type DateProblem = "unreadable" | "early" | "late" | "off";

export interface DatePickerProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "min" | "max" | "type" | "className" | "form">,
    Pick<
      CalendarProps,
      "min" | "max" | "disabledDates" | "weekStartsOn" | "defaultMonth" | "previousLabel" | "nextLabel" | "todayLabel"
    >,
    FieldWords {
  /** Controlled date, such as `2026-12-24`; `null` is none. */
  value?: string | null;
  /** Starting date. */
  defaultValue?: string | null;
  /** Called with the typed or picked date, `null` while the field holds none. */
  onValueChange?: (value: string | null) => void;
  /** Language and order of the date: `en-GB` writes 24/12/2026, `tr` 24.12.2026, `en-US` 12/24/2026. */
  locale?: Intl.LocalesArgument;
  /** Words for a typed date that is not taken. `limit` is the first or last day, written out. */
  problemText?: (problem: DateProblem, limit: string) => string;
  /** Name of the button and of the calendar it opens. */
  openLabel?: string;
  /** App colour of the calendar, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

const letters: Record<string, string> = { day: "dd", month: "mm", year: "yyyy" };

export function DatePicker({
  label,
  hint,
  error,
  required,
  requiredLabel,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  disabledDates,
  weekStartsOn,
  defaultMonth,
  locale = "en-GB",
  previousLabel,
  nextLabel,
  todayLabel,
  placeholder = dayPattern(locale)
    .map((part) => letters[part.type] ?? part.value)
    .join(""),
  problemText = (problem, limit) =>
    problem === "unreadable"
      ? `Write the date as ${writeDay("2026-12-31", locale)}.`
      : problem === "early"
        ? `The first possible day is ${limit}.`
        : problem === "late"
          ? `The last possible day is ${limit}.`
          : "This day cannot be picked.",
  openLabel = "Open the calendar",
  name,
  disabled,
  readOnly,
  id,
  className,
  ref,
  onChange,
  onBlur,
  onKeyDown,
  "data-app": app,
  "aria-describedby": describedBy,
  ...input
}: DatePickerProps) {
  const [own, setOwn] = useState(defaultValue);
  const date = value === undefined ? own : value;
  const [text, setText] = useState(date ? writeDay(date, locale) : "");
  const [seen, setSeen] = useState(date);
  // the language the locale resolves to, so that aliases of one language do not rewrite the day
  const [seenLocale, setSeenLocale] = useState(() => new Intl.DateTimeFormat(locale).resolvedOptions().locale);
  const [open, setOpen] = useState(false);
  // a half-typed date is no mistake yet
  const [left, setLeft] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);

  const limits = { min, max, disabledDates };
  const read = (words: string, finished = false) => {
    const day = readDay(words, locale, finished);
    return day && !isDayOff(day, limits) ? day : null;
  };

  // one language can be written in several ways, so the one it resolves to is followed
  const here = new Intl.DateTimeFormat(locale).resolvedOptions().locale;
  if (date !== seen || here !== seenLocale) {
    setSeen(date);
    setSeenLocale(here);
    // a value from outside is written out; one that was typed stays as it is. A new
    // language writes the day out again whatever was typed, for its order can turn the
    // typed figures into another day and its signs are not the typed ones; only a field
    // without a day, that held none, keeps the words that were typed.
    const again = here !== seenLocale ? date !== null || date !== seen : read(text) !== date;
    if (again) setText(date ? writeDay(date, locale) : "");
  }

  const typed = readDay(text, locale, left);
  const problem: DateProblem | undefined =
    text.trim() === ""
      ? undefined
      : !typed
        ? "unreadable"
        : min && typed < min
          ? "early"
          : max && typed > max
            ? "late"
            : isDayOff(typed, limits)
              ? "off"
              : undefined;
  const limit = problem === "early" ? min : problem === "late" ? max : undefined;
  const words = problem && problemText(problem, limit ? writeDay(limit, locale) : "");

  const change = (next: string | null) => {
    if (next === date) return;
    setOwn(next);
    onValueChange?.(next);
  };

  // what happens when the field is left: the finished date is written out and taken
  const leave = () => {
    setLeft(true);
    const day = read(text, true);
    if (day) setText(writeDay(day, locale));
    change(day);
  };

  // the form is held back by a date that cannot be read, as by an empty required field
  useLayoutEffect(() => {
    box.current?.querySelector("input")?.setCustomValidity(words ?? "");
  }, [words]);
  const reset = useRef(() => {});
  useEffect(() => {
    reset.current = () => {
      setText(defaultValue ? writeDay(defaultValue, locale) : "");
      setLeft(false);
      change(defaultValue);
    };
  });
  useEffect(() => {
    const form = box.current?.querySelector("input")?.form;
    const onReset = () => reset.current();
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, []);

  return (
    <Field
      label={label}
      hint={hint}
      error={error || (left && words)}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={describedBy}
      className={className}
    >
      {(control) => (
        <Popover.Root open={open} onOpenChange={(next) => setOpen(next)}>
          <div ref={box} className={cn(fieldShell, "has-[[data-popup-open]]:border-[3px] has-[[data-popup-open]]:border-ink")}>
            <input
              inputMode="numeric"
              autoComplete="off"
              {...control}
              {...input}
              ref={ref}
              // the date is sent by the hidden input below; `Form` finds the field by this
              data-name={name}
              value={text}
              placeholder={placeholder}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
              onChange={(event) => {
                onChange?.(event);
                setText(event.target.value);
                setLeft(false);
                change(read(event.target.value));
              }}
              onBlur={(event) => {
                onBlur?.(event);
                leave();
              }}
              onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented || readOnly) return;
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setOpen(true);
                }
                // Enter sends the form without the field being left first, so the
                // finished date is in place, written out and taken, before it goes;
                // the Enter that only ends what an IME is writing sends nothing
                if (event.key === "Enter" && !event.nativeEvent.isComposing) flushSync(leave);
              }}
              className={fieldShellInput}
            />
            {name && <input type="hidden" name={name} value={date ?? ""} disabled={disabled} />}
            {!readOnly && (
              <Popover.Trigger
                aria-label={openLabel}
                disabled={disabled}
                className={cn(
                  "-me-3 grid size-target shrink-0 cursor-pointer place-items-center rounded-item disabled:pointer-events-none",
                  focusRing,
                )}
              >
                <Icon name="calendar" size={20} />
              </Popover.Trigger>
            )}
          </div>
          <Popover.Portal>
            <Popover.Positioner anchor={box} align="start" sideOffset={6} className={popupLayer}>
              <Popover.Popup
                ref={popup}
                data-app={app}
                aria-label={openLabel}
                initialFocus={() => popup.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')}
                className={cn(popupSurface, "p-3")}
              >
                <Calendar
                  value={date}
                  onValueChange={(day) => {
                    setText(writeDay(day, locale));
                    change(day);
                    setOpen(false);
                  }}
                  defaultMonth={defaultMonth}
                  min={min}
                  max={max}
                  disabledDates={disabledDates}
                  weekStartsOn={weekStartsOn}
                  locale={locale}
                  previousLabel={previousLabel}
                  nextLabel={nextLabel}
                  todayLabel={todayLabel}
                />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
    </Field>
  );
}
