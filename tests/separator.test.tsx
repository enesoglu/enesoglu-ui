import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Separator } from "../src/ui/separator";

describe("Separator", () => {
  it("is a horizontal separator without a name", () => {
    const { container } = render(<Separator />);
    const rule = container.querySelector("hr");
    expect(rule).toBeInTheDocument();
    expect(rule).not.toHaveAttribute("aria-label");
  });

  it("names the group it divides", () => {
    render(<Separator label="Mağazalar" />);
    expect(screen.getByRole("separator", { name: "Mağazalar" })).toBeInTheDocument();
    const label = screen.getByText("Mağazalar");
    expect(label).toHaveClass("text-quiet");
    expect(label).not.toHaveClass("text-ink");
  });

  it("runs the other way and says so", () => {
    render(<Separator orientation="vertical" />);
    const line = screen.getByRole("separator");
    expect(line).toHaveAttribute("aria-orientation", "vertical");
  });
});
