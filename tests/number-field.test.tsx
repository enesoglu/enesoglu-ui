import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberField } from "../src/ui/number-field";

const formValue = (name: string) => new FormData(document.querySelector("form")!).get(name);

describe("NumberField", () => {
  it("counts with its buttons and stops at the ends", async () => {
    const onValueChange = vi.fn();
    render(<NumberField label="Misafir" defaultValue={2} min={1} max={3} onValueChange={onValueChange} decrementLabel="Azalt" incrementLabel="Artır" />);
    const input = screen.getByRole("textbox", { name: "Misafir" });
    await userEvent.click(screen.getByRole("button", { name: "Artır" }));
    expect(input).toHaveValue("3");
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole("button", { name: "Artır" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Azalt" })).toBeEnabled();
  });

  it("steps with the arrow keys", async () => {
    render(<NumberField label="Adet" defaultValue={10} step={5} />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.keyboard("{ArrowUp}");
    expect(screen.getByRole("textbox")).toHaveValue("15");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("textbox")).toHaveValue("5");
  });

  it("reads a decimal comma and gives the form a plain number", async () => {
    render(
      <form>
        <NumberField label="Ağırlık" name="kg" locale="tr" step="any" />
      </form>,
    );
    await userEvent.type(screen.getByRole("textbox"), "1234,5");
    await userEvent.tab();
    expect(screen.getByRole("textbox")).toHaveValue("1.234,5");
    expect(formValue("kg")).toBe("1234.5");
  });

  it("reports an emptied field as null", async () => {
    const onValueChange = vi.fn();
    render(<NumberField label="Adet" defaultValue={7} onValueChange={onValueChange} />);
    await userEvent.clear(screen.getByRole("textbox"));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("passes the ref, the hint and the error, and has no buttons when read only", () => {
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(<NumberField ref={ref} label="Adet" hint="En çok 5" />);
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Adet" }));
    expect(ref.current).toHaveAccessibleDescription("En çok 5");
    rerender(<NumberField ref={ref} label="Adet" error="Bir sayı yaz." readOnly />);
    expect(ref.current).toBeInvalid();
    expect(ref.current).toHaveAccessibleDescription("Bir sayı yaz.");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
