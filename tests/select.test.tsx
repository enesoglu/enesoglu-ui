import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Select } from "../src/ui/select";

describe("Select", () => {
  it("shows the label and the placeholder, then picks a value", async () => {
    render(
      <Select
        id="ay"
        label="Ay"
        placeholder="Bir ay seç"
        options={[
          { value: "ocak", label: "Ocak" },
          { value: "subat", label: "Şubat" },
        ]}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Ay" });
    expect(trigger).toHaveTextContent("Bir ay seç");
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "Şubat" }));
    expect(trigger).toHaveTextContent("Şubat");
  });

  it("is named by its label without an id and shows its error", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Select ref={ref} label="Ay" hint="İpucu" error="Bir ay seç." disabled options={[]} />);
    const trigger = screen.getByRole("combobox", { name: "Ay" });
    expect(ref.current).toBe(trigger);
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAccessibleDescription("Bir ay seç.");
  });
});
