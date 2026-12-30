import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { showsLabel, ticks } from "../src/lib/chart";
import { BarChart } from "../src/ui/bar-chart";

const data = [
  { label: "Sep", value: 10 },
  { label: "Oct", name: "October", value: -5 },
  { label: "Nov", value: 20 },
];

describe("BarChart", () => {
  it("has every value in a table", () => {
    render(<BarChart label="Spending" data={data} format={(value) => `₺${value}`} />);
    const table = screen.getByRole("table", { name: "Spending" });
    expect(within(table).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Sep", "October", "Nov"]);
    expect(within(table).getByRole("cell", { name: "₺-5" })).toBeInTheDocument();
  });

  it("reads the bars with the arrow keys, starting at the coloured one", async () => {
    render(<BarChart label="Spending" data={data} highlight="Oct" format={(value) => `₺${value}`} />);
    const chart = screen.getByRole("slider", { name: "Spending" });
    await userEvent.tab();
    expect(chart).toHaveFocus();
    expect(chart).toHaveAttribute("aria-valuetext", "October: ₺-5");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(chart).toHaveAttribute("aria-valuetext", "Nov: ₺20");
    expect(chart).toHaveAttribute("aria-valuenow", "3");
    await userEvent.keyboard("{Home}");
    expect(chart).toHaveAttribute("aria-valuetext", "Sep: ₺10");
  });

  it("reads the bar under the pointer and forgets it when the pointer leaves", () => {
    render(<BarChart label="Spending" data={data} highlight="Oct" />);
    const chart = screen.getByRole("slider");
    chart.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
    fireEvent.pointerMove(chart, { clientX: 20 });
    expect(chart).toHaveAttribute("aria-valuenow", "1");
    fireEvent.pointerLeave(chart);
    expect(chart).toHaveAttribute("aria-valuenow", "2");
  });

  it("picks the bar under the pointer when there are fewer than four bars", () => {
    render(
      <BarChart
        label="Totals"
        data={[
          { label: "2025", value: 10 },
          { label: "2026", value: 20 },
        ]}
      />,
    );
    const chart = screen.getByRole("slider");
    chart.getBoundingClientRect = () => ({ left: 0, width: 430 }) as DOMRect;
    fireEvent.pointerMove(chart, { clientX: 50 });
    expect(chart).toHaveAttribute("aria-valuenow", "1");
    fireEvent.pointerMove(chart, { clientX: 160 });
    expect(chart).toHaveAttribute("aria-valuenow", "2");
  });

  it("hangs a negative bar under the line and shows words without data", () => {
    const { container, rerender } = render(<BarChart label="Left" data={data} />);
    const bars = [...container.querySelectorAll("rect")];
    // from 20 to -5: the line is at 80 %
    expect(bars.map((bar) => [bar.getAttribute("y"), bar.getAttribute("height")])).toEqual([
      ["40%", "40%"],
      ["80%", "20%"],
      ["0%", "80%"],
    ]);
    rerender(<BarChart label="Left" data={[]} empty="Yok" />);
    expect(screen.getByRole("figure", { name: "Left" })).toHaveTextContent("Yok");
    expect(screen.queryByRole("slider")).toBeNull();
  });
});

describe("chart helpers", () => {
  it("finds round numbers around the values", () => {
    expect(ticks(109.5, 119.5)).toEqual([105, 110, 115, 120]);
    expect(ticks(0, 0.3)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(ticks(5, 5)[0]).toBeLessThan(5);
    expect(ticks(0, 0)).toContain(0);
  });

  it("thins the labels out around the one that is read", () => {
    const shown = (active: number | null) =>
      Array.from({ length: 10 }, (_, index) => index).filter((index) => showsLabel(index, 3, 9, active));
    expect(shown(null)).toEqual([0, 3, 6, 9]);
    expect(shown(4)).toEqual([0, 4, 9]);
  });
});
