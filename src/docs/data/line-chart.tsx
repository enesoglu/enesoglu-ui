import type { Doc } from "../../showcase/doc";
import { LineChart } from "../../ui/line-chart";

const lira = (value: number) => `₺${value.toFixed(2)}`;

/** A price holds until the next one, so the line goes in steps. */
function Steps() {
  return (
    <LineChart
      label="Price of lavaş"
      labels={["24 Sep", "8 Oct", "1 Nov", "14 Nov"]}
      series={[{ label: "Price", values: [109.5, 109.5, 115, 119.5] }]}
      shape="step"
      format={lira}
      formatAxis={(value) => `₺${value}`}
    />
  );
}

/** Lines to compare with are grey and dashed. The line above says what is what and reads the point. */
function Compared() {
  const days = Array.from({ length: 30 }, (_, index) => `${index + 1} Nov`);
  const run = (step: number, wave: number) => days.map((_, index) => Math.round(index * step + Math.sin(index / wave) * 160 + 120));
  return (
    <LineChart
      label="Spent so far in the month"
      labels={days}
      series={[
        { label: "This month", values: run(92, 3).map((value, index) => (index < 19 ? value : null)) },
        { label: "Last month", values: run(104, 4) },
        { label: "Average", values: run(98, 90) },
      ]}
      format={(value) => `₺${value.toLocaleString("en")}`}
      fromZero
    />
  );
}

/** Where a value is missing the line has a gap. A value alone is a point. */
function Gaps() {
  return (
    <LineChart
      label="Players each day"
      labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      series={[{ label: "Players", values: [18, 24, null, 31, null, 42, 38] }]}
      missing="Not counted"
      height={160}
    />
  );
}

function OnePoint() {
  return <LineChart label="Price of milk" labels={["14 Nov"]} series={[{ label: "Price", values: [34.9] }]} format={lira} height={120} />;
}

function Empty() {
  return <LineChart label="Price of bread" labels={[]} series={[]} empty="Bought once, the price starts here." height={120} />;
}

export default {
  use: "Shows how something went over time. For a few separate amounts, use the bar chart.",
  examples: { Steps, Compared, Gaps, OnePoint, Empty },
  keys: [
    ["Tab", "Goes to the chart and reads the last point"],
    ["Left and right arrow", "Read the point before or after"],
    ["Home and End", "Read the first or the last point"],
  ],
  wide: true,
} satisfies Doc;
