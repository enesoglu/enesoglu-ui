import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Segmented } from "../src/ui/segmented";

const items = [
  { value: "week", label: "Hafta" },
  { value: "month", label: "Ay" },
  { value: "year", label: "Yıl" },
];
const formValues = (name: string) => new FormData(document.querySelector("form")!).getAll(name);

describe("Segmented", () => {
  it("is a named radio group with a form value", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <Segmented label="Dönem" name="period" items={items} defaultValue="week" onValueChange={onValueChange} />
      </form>,
    );
    expect(screen.getByRole("radiogroup", { name: "Dönem" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Ay" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("month");
    expect(screen.getByRole("radio", { name: "Ay" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Hafta" })).not.toBeChecked();
    expect(formValues("period")).toEqual(["month"]);
  });

  it("walks with the arrow keys", async () => {
    render(<Segmented aria-label="Dönem" items={items} defaultValue="week" />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Ay" })).toBeChecked();
  });

  it("follows its value when controlled", async () => {
    render(<Segmented aria-label="Dönem" items={items} value="week" />);
    await userEvent.click(screen.getByRole("radio", { name: "Yıl" }));
    expect(screen.getByRole("radio", { name: "Hafta" })).toBeChecked();
  });

  it("takes several, in the order of the choices", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <Segmented multiple label="Dönemler" name="p" items={items} defaultValue={["year"]} onValueChange={onValueChange} />
      </form>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Hafta" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["week", "year"]);
    expect(formValues("p")).toEqual(["week", "year"]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Yıl" }));
    expect(formValues("p")).toEqual(["week"]);
  });

  it.each([true, undefined] as const)("holds the form back while a needed choice is missing (multiple: %s)", async (multiple) => {
    render(
      <form>
        <Segmented {...(multiple ? { multiple } : {})} label="Dönem" name="p" required items={items} />
      </form>,
    );
    const form = document.querySelector("form")!;
    expect(form.checkValidity()).toBe(false);
    await userEvent.click(screen.getByText("Ay", { selector: ":not([aria-hidden])" }));
    expect(form.checkValidity()).toBe(true);
  });

  it("holds the form back in multiple mode when the first item is disabled", async () => {
    render(
      <form>
        <Segmented multiple label="Dönem" name="p" required items={[{ ...items[0], disabled: true }, items[1], items[2]]} />
      </form>,
    );
    const form = document.querySelector("form")!;
    expect(form.checkValidity()).toBe(false);
    await userEvent.click(screen.getByRole("checkbox", { name: "Yıl" }));
    expect(form.checkValidity()).toBe(true);
  });

  it("speaks its error and leaves a choice that is off alone", async () => {
    render(<Segmented label="Dönem" error="Birini seç." items={[items[0], { ...items[1], disabled: true }]} />);
    expect(screen.getByRole("radiogroup")).toHaveAccessibleDescription("Birini seç.");
    expect(screen.getByRole("radio", { name: "Ay" })).toHaveAttribute("aria-disabled", "true");
  });
});
