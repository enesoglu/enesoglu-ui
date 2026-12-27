import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LineChart } from "../src/ui/line-chart";

const labels = ["Mon", "Tue", "Wed", "Thu"];
const two = [
  { label: "Now", values: [10, 20, null, null] },
  { label: "Before", values: [12, 14, 16, 18] },
];

describe("LineChart", () => {
  it("has every value of every line in a table, gaps in words", () => {
    render(<LineChart label="Players" labels={labels} series={two} missing="Yok" />);
    const table = screen.getByRole("table", { name: "Players" });
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Now", "Before"]);
    expect(within(table).getByRole("row", { name: "Wed Yok 16" })).toBeInTheDocument();
  });

  it("starts at the last known point and walks with the keys", async () => {
    render(<LineChart label="Players" labels={labels} series={two} missing="none" />);
    const chart = screen.getByRole("slider", { name: "Players" });
    await userEvent.tab();
    expect(chart).toHaveAttribute("aria-valuetext", "Tue: Now 20, Before 14");
    await userEvent.keyboard("{ArrowRight}");
    expect(chart).toHaveAttribute("aria-valuetext", "Wed: Now none, Before 16");
    await userEvent.keyboard("{End}{ArrowRight}");
    expect(chart).toHaveAttribute("aria-valuetext", "Thu: Now none, Before 18");
  });

  it("shows the values of the point nearest to the pointer above the chart", () => {
    const { container } = render(<LineChart label="Players" labels={labels} series={two} />);
    const chart = screen.getByRole("slider");
    chart.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
    fireEvent.pointerMove(chart, { clientX: 60 });
    expect([...container.querySelectorAll("[data-series]")].map((line) => line.textContent)).toEqual(["Now20", "Before14"]);
    fireEvent.pointerMove(chart, { clientX: 20 });
    expect([...container.querySelectorAll("[data-series]")].map((line) => line.textContent)).toEqual(["Now10", "Before12"]);
  });

  it("breaks the line at a gap and marks a value alone", () => {
    const values = Array.from({ length: 14 }, (_, index) => (index === 3 || index === 5 ? null : index));
    const { container } = render(<LineChart label="Long" labels={values.map(String)} series={[{ label: "A", values }]} />);
    expect(container.querySelector("path")!.getAttribute("d")!.match(/M/g)).toHaveLength(3);
    // 14 points are too many to mark each: only the one alone and the last
    expect([...container.querySelectorAll("circle")].map((circle) => circle.getAttribute("data-point"))).toEqual(["4", "13"]);
  });

  it("goes in steps, stands one point in the middle and says when it is empty", () => {
    const { container, rerender } = render(
      <LineChart label="Price" labels={["a", "b"]} series={[{ label: "A", values: [0, 3] }]} shape="step" />,
    );
    expect(container.querySelector("path")).toHaveAttribute("d", "M0 100H100V0");
    rerender(<LineChart label="Price" labels={["a"]} series={[{ label: "A", values: [5] }]} />);
    expect(container.querySelector("circle")).toHaveAttribute("cx", "50%");
    rerender(<LineChart label="Price" labels={["a"]} series={[{ label: "A", values: [null] }]} empty="Boş" />);
    expect(screen.getByRole("figure", { name: "Price" })).toHaveTextContent("Boş");
    expect(screen.queryByRole("slider")).toBeNull();
  });
});
