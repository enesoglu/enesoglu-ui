import type { Doc } from "../../showcase/doc";
import { Calendar } from "../../ui/calendar";

/** Today has the small dot. */
function Default() {
  return <Calendar aria-label="Day of the trip" />;
}

function Picked() {
  return <Calendar aria-label="Arrival" defaultValue="2026-12-29" />;
}

/** Weekends and one holiday are off, and so is everything outside `min` and `max`. */
function DaysOff() {
  return (
    <Calendar
      aria-label="Appointment"
      defaultValue="2027-01-05"
      min="2027-01-04"
      max="2027-02-26"
      disabledDates={(day) => day === "2027-01-20" || [0, 6].includes(new Date(day).getUTCDay())}
    />
  );
}

/** `locale` names the months, `weekStartsOn` sets the first column. */
function OtherLanguage() {
  return (
    <div className="flex flex-wrap gap-x-16 gap-y-8">
      <Calendar aria-label="Gidiş" locale="tr" defaultValue="2026-10-29" previousLabel="Önceki ay" nextLabel="Sonraki ay" todayLabel="bugün" />
      <Calendar aria-label="Departure" locale="en-US" weekStartsOn={0} defaultValue="2026-07-04" />
    </div>
  );
}

export default {
  use: "A month that stays on the page, for a day that is picked by looking: a booking, a report. In a form, use the date picker.",
  examples: { Default, Picked, DaysOff, OtherLanguage },
  keys: [
    ["Arrow keys", "The day or the week before and after"],
    ["Home and End", "The first and the last day of the week"],
    ["Page Up and Page Down", "The month before and after; the year with Shift"],
    ["Enter or Space", "Picks the day"],
  ],
} satisfies Doc;
