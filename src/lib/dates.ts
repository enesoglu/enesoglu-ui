/**
 * Days without a clock: every date is a string such as `2026-12-24`, so no
 * time zone can move it to the day before. Strings of this shape also sort and
 * compare as dates do.
 */

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/** `2026-12-24` from its parts, or `undefined` for a day that does not exist, such as 31 June. */
export function makeDay(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1000 || date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return undefined;
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

const dateOf = (day: string) => new Date(`${day}T00:00:00Z`);
const dayOf = (date: Date) => date.toISOString().slice(0, 10);

export function addDays(day: string, count: number) {
  const date = dateOf(day);
  date.setUTCDate(date.getUTCDate() + count);
  return dayOf(date);
}

/** The same day of another month, or its last day when it is shorter. */
export function addMonths(day: string, count: number) {
  const date = dateOf(day);
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(wanted, last));
  return dayOf(date);
}

/** 0 is Sunday. */
export const weekday = (day: string) => dateOf(day).getUTCDay();

export const monthOf = (day: string) => day.slice(0, 7);

/** Moves a day into the limits. */
export function clampDay(day: string, min?: string, max?: string) {
  if (min && day < min) return min;
  if (max && day > max) return max;
  return day;
}

export function formatDay(day: string, locale: Intl.LocalesArgument, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(dateOf(day));
}

const figures: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", calendar: "gregory", numberingSystem: "latn" };

/** `24/12/2026`, in the order and with the signs of the language. */
export const writeDay = (day: string, locale: Intl.LocalesArgument) => formatDay(day, locale, figures);

/** The parts of a written date in the order of the language. */
export function dayPattern(locale: Intl.LocalesArgument) {
  return new Intl.DateTimeFormat(locale, { ...figures, timeZone: "UTC" }).formatToParts(new Date(0));
}

/**
 * Reads a date somebody typed: with any signs between the figures, with none
 * at all (`24122026`, `241226`), or as `2026-12-24`. A year of two figures counts only
 * with `finished`, because more may still come.
 */
export function readDay(text: string, locale: Intl.LocalesArgument, finished = false) {
  const words = text.trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(words);
  if (iso) return makeDay(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const order = dayPattern(locale)
    .map((part) => part.type)
    .filter((type) => type === "day" || type === "month" || type === "year");
  let parts = words.split(/\D+/).filter(Boolean);
  if (parts.length === 1 && /^(\d{6}|\d{8})$/.test(words)) {
    let at = 0;
    parts = order.map((type) => words.slice(at, (at += type === "year" ? words.length - 4 : 2)));
  }
  if (parts.length !== 3) return undefined;
  const found = Object.fromEntries(order.map((type, index) => [type, parts[index]]));
  if (found.year.length !== 4 && !(finished && found.year.length === 2)) return undefined;
  const year = Number(found.year) + (found.year.length === 2 ? 2000 : 0);
  return makeDay(year, Number(found.month), Number(found.day));
}
