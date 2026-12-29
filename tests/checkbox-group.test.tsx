import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CheckboxGroup } from "../src/ui/checkbox-group";

const options = [
  { value: "a", label: "Fişler" },
  { value: "b", label: "Ürünler", description: "1830 satır" },
  { value: "c", label: "Mağazalar" },
];
const form = () => document.querySelector("form")!;

describe("CheckboxGroup", () => {
  it("gives the form every ticked value, in the order of the options", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <CheckboxGroup label="Dışa aktar" name="what" options={options} defaultValue={["c"]} onValueChange={onValueChange} />
      </form>,
    );
    expect(screen.getByRole("group", { name: "Dışa aktar" })).toBeInTheDocument();
    await userEvent.click(screen.getByText("Fişler"));
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "c"]);
    expect(new FormData(form()).getAll("what")).toEqual(["a", "c"]);
  });

  it("takes and drops all of them with the first row, which is mixed in between", async () => {
    const onValueChange = vi.fn();
    render(<CheckboxGroup label="Dışa aktar" selectAll="Hepsi" options={options} defaultValue={["b"]} onValueChange={onValueChange} />);
    const all = screen.getByRole("checkbox", { name: "Hepsi" });
    expect(all).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(all);
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
    expect(all).toBeChecked();
    await userEvent.click(all);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(all).not.toBeChecked();
  });

  it("asks for at least one when required", async () => {
    render(
      <form>
        <CheckboxGroup label="Dışa aktar" required options={options} />
      </form>,
    );
    expect(form().checkValidity()).toBe(false);
    await userEvent.click(screen.getByRole("checkbox", { name: "Mağazalar" }));
    expect(form().checkValidity()).toBe(true);
  });

  it("still asks for at least one when the first option is disabled", async () => {
    render(
      <form>
        <CheckboxGroup
          label="Dışa aktar"
          required
          options={[{ ...options[0], disabled: true }, options[1], options[2]]}
        />
      </form>,
    );
    expect(form().checkValidity()).toBe(false);
    await userEvent.click(screen.getByRole("checkbox", { name: "Mağazalar" }));
    expect(form().checkValidity()).toBe(true);
  });

  it("follows its value when controlled and speaks its error", async () => {
    render(<CheckboxGroup label="Dışa aktar" options={options} value={["a"]} error="Birini seç." />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Mağazalar" }));
    expect(screen.getByRole("checkbox", { name: "Mağazalar" })).not.toBeChecked();
    expect(screen.getByRole("group")).toHaveAccessibleDescription("Birini seç.");
  });
});
