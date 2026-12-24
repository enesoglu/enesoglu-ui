import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field } from "../src/ui/field";
import { Radio } from "../src/ui/radio";
import { Select } from "../src/ui/select";
import { TextField } from "../src/ui/text-field";
import { Textarea } from "../src/ui/textarea";

describe("Field", () => {
  it("names and describes its control", () => {
    render(
      <Field label="Tutar" hint="Lira olarak" required requiredLabel="Gerekli">
        {(control) => <input {...control} />}
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Tutar" });
    expect(input).toHaveAccessibleDescription("Lira olarak");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("Gerekli")).toBeInTheDocument();
  });

  it("puts the error in place of the hint", () => {
    render(
      <Field label="Tutar" hint="Lira olarak" error="Bir tutar yaz.">
        {(control) => <input {...control} />}
      </Field>,
    );
    expect(screen.getByRole("textbox")).toBeInvalid();
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Bir tutar yaz.");
    expect(screen.queryByText("Lira olarak")).not.toBeInTheDocument();
  });

  it("names a group", () => {
    render(
      <Field group label="Plan">
        {(control) => <div role="group" {...control} />}
      </Field>,
    );
    expect(screen.getByRole("group", { name: "Plan" })).toBeInTheDocument();
  });

  it.each([
    ["TextField", <TextField label="Ad" required requiredLabel="Zorunlu" />],
    ["Textarea", <Textarea label="Ad" required requiredLabel="Zorunlu" />],
    ["Select", <Select label="Ad" required requiredLabel="Zorunlu" options={[]} />],
    ["Radio", <Radio label="Ad" required requiredLabel="Zorunlu" options={[]} />],
  ])("takes the word for required through %s", (_, field) => {
    render(field);
    expect(screen.getByText("Zorunlu")).toBeInTheDocument();
    expect(screen.queryByText("Required")).not.toBeInTheDocument();
  });
});
