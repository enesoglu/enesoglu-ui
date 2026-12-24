import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Textarea } from "../src/ui/textarea";

describe("Textarea", () => {
  it("is a labelled multiline field", () => {
    render(<Textarea id="not" label="Not" hint="Kısa tut." />);
    const field = screen.getByLabelText("Not");
    expect(field.tagName).toBe("TEXTAREA");
    expect(field).toHaveAccessibleDescription("Kısa tut.");
  });

  it.each([false, null, ""])("stays valid and keeps its hint when error is %j", (error) => {
    render(<Textarea label="Not" hint="Kısa tut." error={error} />);
    expect(screen.getByLabelText("Not")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Not")).toHaveAccessibleDescription("Kısa tut.");
  });
});
