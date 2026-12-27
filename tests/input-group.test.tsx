import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InputGroup } from "../src/ui/input-group";

describe("InputGroup", () => {
  it("reads its fixed words with the field and keeps them out of the value", async () => {
    render(
      <form>
        <InputGroup label="Adres" name="address" prefix="https://" suffix=".enesoglu.com" hint="Kısa tut." />
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "Adres" });
    expect(input).toHaveAccessibleDescription("https:// .enesoglu.com Kısa tut.");
    await userEvent.type(input, "cv");
    expect(new FormData(document.querySelector("form")!).get("address")).toBe("cv");
  });

  it("goes to the field when its fixed words are pressed, and leaves the button alone", async () => {
    const onClick = vi.fn();
    render(<InputGroup label="Adres" suffix=".com" action={<button onClick={onClick}>Kopyala</button>} />);
    await userEvent.click(screen.getByText(".com"));
    expect(screen.getByRole("textbox")).toHaveFocus();
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("button")).toHaveFocus();
  });

  it("speaks its error in place of the hint", () => {
    render(<InputGroup label="Adres" suffix=".com" hint="Kısa tut." error="Bu ad alınmış." />);
    expect(screen.getByRole("textbox")).toBeInvalid();
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(".com Bu ad alınmış.");
  });
});
