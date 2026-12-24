import { useState } from "react";
import type { Doc } from "../../showcase/doc";
import { DatePicker } from "../../ui/date-picker";

function Default() {
  return <DatePicker label="Date of the receipt" name="date" defaultValue="2026-12-24" className="max-w-80" />;
}

/** Type `241226`, `24.12.26` or `24 12 2026`: the field writes it out when you leave it. */
function Empty() {
  return <DatePicker label="Birthday" name="birthday" hint="Type it or pick it" className="max-w-80" />;
}

/** Days that are off can be neither picked nor typed. The field says why. */
function Limits() {
  const [day, setDay] = useState<string | null>("2027-01-05");
  return (
    <DatePicker
      label="Appointment"
      value={day}
      onValueChange={setDay}
      min="2027-01-04"
      max="2027-02-26"
      disabledDates={(one) => [0, 6].includes(new Date(one).getUTCDay())}
      hint={day ? `Your day: ${day}` : "Monday to Friday, until 26 February"}
      className="max-w-80"
    />
  );
}

function OtherLanguage() {
  return (
    <DatePicker
      label="Gidiş"
      locale="tr"
      required
      requiredLabel="Zorunlu"
      placeholder="gg.aa.yyyy"
      openLabel="Takvimi aç"
      previousLabel="Önceki ay"
      nextLabel="Sonraki ay"
      todayLabel="bugün"
      problemText={() => "Tarihi 31.12.2026 gibi yaz."}
      className="max-w-80"
    />
  );
}

function WithError() {
  return <DatePicker label="Delivery" required defaultValue="2026-12-25" error="Nobody delivers on this day. Pick another." className="max-w-80" />;
}

function Disabled() {
  return (
    <div className="grid max-w-80 gap-5">
      <DatePicker label="Member since" defaultValue="2024-03-01" disabled />
      <DatePicker label="Ends on" defaultValue="2027-03-01" readOnly hint="Renews by itself" />
    </div>
  );
}

export default {
  use: "One date in a form. People type dates they know and pick the ones they look for.",
  examples: { Default, Empty, Limits, OtherLanguage, WithError, Disabled },
  keys: [
    ["Figures", "Write the date"],
    ["Arrow down", "Opens the calendar"],
    ["Arrow keys", "Walk the days"],
    ["Page Up and Page Down", "The month before and after; the year with Shift"],
    ["Enter", "Picks the day and closes the calendar"],
    ["Escape", "Closes the calendar"],
  ],
} satisfies Doc;
