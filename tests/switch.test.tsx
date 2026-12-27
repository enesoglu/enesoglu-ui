import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Switch } from "../src/ui/switch";

describe("Switch", () => {
  it("switches on a press of the row", async () => {
    render(<Switch id="koyu" label="Koyu tema" />);
    const control = screen.getByRole("switch", { name: "Koyu tema" });
    expect(control).toHaveAttribute("aria-checked", "false");
    await userEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByText("Koyu tema"));
    expect(control).toHaveAttribute("aria-checked", "false");
  });
});
