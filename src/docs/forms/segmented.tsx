import { useState } from "react";
import { Icon } from "../../brand/icon";
import type { Doc } from "../../showcase/doc";
import { Segmented } from "../../ui/segmented";

const periods = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

function Default() {
  const [period, setPeriod] = useState("month");
  return <Segmented aria-label="Period" items={periods} value={period} onValueChange={setPeriod} className="max-w-md" />;
}

function WithLabel() {
  return (
    <Segmented
      label="Units"
      hint="For distances and speeds"
      name="units"
      defaultValue="metric"
      items={[
        { value: "metric", label: "Kilometres" },
        { value: "imperial", label: "Miles" },
      ]}
      className="max-w-md"
    />
  );
}

/** With `multiple`, each one is on or off by itself. */
function Several() {
  return (
    <Segmented
      multiple
      label="Repeat on"
      defaultValue={["mon", "wed"]}
      items={[
        { value: "mon", label: "Mon" },
        { value: "tue", label: "Tue" },
        { value: "wed", label: "Wed" },
        { value: "thu", label: "Thu" },
        { value: "fri", label: "Fri" },
      ]}
      className="max-w-xl"
    />
  );
}

/** An icon needs an `aria-label`. */
function Icons() {
  return (
    <Segmented
      aria-label="Align the text"
      defaultValue="left"
      items={[
        { value: "left", label: <Icon name="align-left" />, "aria-label": "Left" },
        { value: "center", label: <Icon name="align-center" />, "aria-label": "Centre" },
        { value: "right", label: <Icon name="align-right" />, "aria-label": "Right" },
      ]}
      className="max-w-64"
    />
  );
}

/** What does not fit takes the next line. */
function LongWords() {
  return (
    <Segmented
      label="Error correction"
      defaultValue="medium"
      items={[
        { value: "low", label: "Low, for a clean screen" },
        { value: "medium", label: "Medium, for most prints" },
        { value: "high", label: "High, for a code with a logo in the middle" },
      ]}
      className="max-w-lg"
    />
  );
}

function WithError() {
  return <Segmented label="Report every" required items={periods} error="Pick one." className="max-w-md" />;
}

function Disabled() {
  return (
    <div className="grid max-w-md gap-5">
      <Segmented label="Billing" items={periods} defaultValue="year" disabled />
      <Segmented label="Export" items={[periods[0], periods[1], { ...periods[2], disabled: true }]} defaultValue="week" />
    </div>
  );
}

export default {
  use: "One choice out of two to five short ones that changes what is on the screen. For longer words use radio, for pages use tabs.",
  examples: { Default, WithLabel, Several, Icons, LongWords, WithError, Disabled },
  keys: [
    ["Tab", "Goes to the chosen one; with several choices, to each in turn"],
    ["Arrow keys", "Pick the next or the previous one"],
    ["Space", "Turns one on or off, with several choices"],
  ],
} satisfies Doc;
