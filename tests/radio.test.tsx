import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Radio } from "../src/ui/radio";

describe("Radio", () => {
  it("picks one choice of a group", async () => {
    render(
      <Radio
        aria-label="Plan"
        options={[
          { value: "aylik", label: "Aylık" },
          { value: "yillik", label: "Yıllık" },
        ]}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toBeInTheDocument();
    const monthly = screen.getByRole("radio", { name: "Aylık" });
    await userEvent.click(monthly);
    expect(monthly).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Yıllık" })).toHaveAttribute("aria-checked", "false");
  });

  it("takes its name and its error from the words around it", () => {
    render(<Radio label="Plan" error="Birini seç." options={[{ value: "aylik", label: "Aylık" }]} />);
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toHaveAccessibleDescription("Birini seç.");
  });
});
