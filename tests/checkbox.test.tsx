import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Checkbox } from "../src/ui/checkbox";

describe("Checkbox", () => {
  it("toggles on click and through the label", async () => {
    render(<Checkbox id="haber" label="Bana haber gönder" />);
    const box = screen.getByRole("checkbox", { name: "Bana haber gönder" });
    expect(box).toHaveAttribute("aria-checked", "false");
    await userEvent.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByText("Bana haber gönder"));
    expect(box).toHaveAttribute("aria-checked", "false");
  });

  it("takes its name from aria-label when there are no words", () => {
    render(<Checkbox aria-label="Satırı seç" />);
    expect(screen.getByRole("checkbox", { name: "Satırı seç" })).toBeInTheDocument();
  });

  it("carries a name for forms", () => {
    const { container } = render(<Checkbox name="haber" label="Bana haber gönder" />);
    expect(container.querySelector('input[type="checkbox"][name="haber"]')).toBeInTheDocument();
  });
});
