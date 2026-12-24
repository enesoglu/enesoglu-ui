import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "../src/ui/progress";

describe("Progress", () => {
  it("fills to the value", () => {
    render(<Progress value={64} aria-label="Yükleme" />);
    const bar = screen.getByRole("progressbar", { name: "Yükleme" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
  });
});
