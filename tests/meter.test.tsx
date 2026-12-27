import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Meter } from "../src/ui/meter";

describe("Meter", () => {
  it("is named by its label and says the amount in words", () => {
    render(<Meter label="Pages" value={42} max={500} valueText="42 of 500 pages" />);
    const meter = screen.getByRole("meter", { name: "Pages" });
    expect(meter).toHaveAttribute("aria-valuenow", "42");
    expect(meter).toHaveAttribute("aria-valuemax", "500");
    expect(meter).toHaveAttribute("aria-valuetext", "42 of 500 pages");
  });

  it("writes the share by itself and stays valid over the limit", () => {
    render(<Meter label="Storage" value={6} min={1} max={5} />);
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "5");
    expect(meter).toHaveAttribute("aria-valuetext", "125%");
    expect(meter.querySelector("svg")).not.toBeNull();
  });
});
