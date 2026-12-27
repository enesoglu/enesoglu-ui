import type { Doc } from "../../showcase/doc";
import { BarChart } from "../../ui/bar-chart";

const lira = (value: number) => `${value < 0 ? "-" : ""}₺${Math.abs(Math.round(value)).toLocaleString("en")}`;

const months = [
  { label: "Jun", name: "June 2026", value: 1980 },
  { label: "Jul", name: "July 2026", value: 2640 },
  { label: "Aug", name: "August 2026", value: 2110 },
  { label: "Sep", name: "September 2026", value: 1229 },
  { label: "Oct", name: "October 2026", value: 3271 },
  { label: "Nov", name: "November 2026", value: 2840.95 },
];

/** The month on the screen is in the app colour. On a phone only its value is written; press another bar to read it. */
function Default() {
  return <BarChart label="Spending by month" data={months} highlight="Nov" format={lira} />;
}

/** Labels that would touch are left out, the values are read one by one. */
function Many() {
  const days = Array.from({ length: 30 }, (_, index) => ({
    label: String(index + 1),
    name: `${index + 1} November`,
    value: [0, 186, 0, 96, 513, 45, 110, 0, 324, 72][index % 10] + index * 4,
  }));
  return <BarChart label="Spending by day in November" data={days} highlight="25" format={lira} />;
}

/** Below zero the bars hang under the line. */
function Negative() {
  return (
    <BarChart
      label="Left over by month"
      data={[
        { label: "Jul", value: 420 },
        { label: "Aug", value: 130 },
        { label: "Sep", value: -260 },
        { label: "Oct", value: -90 },
        { label: "Nov", value: 310 },
      ]}
      format={lira}
      height={180}
    />
  );
}

/** One bar keeps a usual width. */
function OneBar() {
  return <BarChart label="Spending by month, first month" data={months.slice(-1)} highlight="Nov" format={lira} height={140} />;
}

function Empty() {
  return <BarChart label="Spending by month, no receipts" data={[]} empty="The first receipt starts the chart." height={140} />;
}

export default {
  use: "Compares a few amounts that have an order, such as months. For names with long words, use the share bar.",
  examples: { Default, Many, Negative, OneBar, Empty },
  keys: [
    ["Tab", "Goes to the chart and reads the coloured bar"],
    ["Left and right arrow", "Read the bar before or after"],
    ["Home and End", "Read the first or the last bar"],
  ],
  wide: true,
} satisfies Doc;
