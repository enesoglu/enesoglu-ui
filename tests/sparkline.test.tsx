import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "../src/ui/sparkline";

describe("Sparkline", () => {
  it("is an image in words that ends in a dot at the last value", () => {
    const { container } = render(<Sparkline label="Rose to 20" values={[10, 15, 20]} />);
    expect(screen.getByRole("img", { name: "Rose to 20" })).toBeInTheDocument();
    expect(container.querySelector("polyline")).toHaveAttribute("points", "0,100 50,50 100,0");
    expect(container.querySelector("circle")).toHaveAttribute("cy", "0%");
  });

  it("draws equal values level, one value as a dot and none as nothing", () => {
    const { container, rerender } = render(<Sparkline label="x" values={[7, 7]} />);
    expect(container.querySelector("polyline")).toHaveAttribute("points", "0,50 100,50");
    rerender(<Sparkline label="x" values={[7]} />);
    expect(container.querySelector("polyline")).toBeNull();
    expect(container.querySelector("circle")).toHaveAttribute("cy", "50%");
    rerender(<Sparkline label="x" values={[]} />);
    expect(container.querySelector("circle")).toBeNull();
  });
});
