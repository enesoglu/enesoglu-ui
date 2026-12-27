import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TextField } from "../src/ui/text-field";

describe("TextField", () => {
  it("focuses the field when its label is pressed, without an id", async () => {
    render(<TextField label="Ad" />);
    await userEvent.click(screen.getByText("Ad"));
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("wires the label, the hint and the placeholder", () => {
    render(
      <TextField id="eposta" label="E-posta" hint="Size ulaşmamız için." placeholder="ad@site.com" />,
    );
    const input = screen.getByLabelText("E-posta");
    expect(input).toHaveAttribute("placeholder", "ad@site.com");
    expect(input).toHaveAccessibleDescription("Size ulaşmamız için.");
  });

  it("marks the field invalid and speaks the error", () => {
    render(<TextField id="eposta" label="E-posta" error="Bu e-posta yazılmış." />);
    const input = screen.getByLabelText("E-posta");
    expect(input).toHaveAccessibleDescription("Bu e-posta yazılmış.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("data-invalid");
  });

  it.each([false, null, ""])("stays valid and keeps its hint when error is %j", (error) => {
    render(<TextField label="Ad" hint="Kısa tut." error={error} />);
    const input = screen.getByLabelText("Ad");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("data-invalid");
    expect(input).toHaveAccessibleDescription("Kısa tut.");
  });

  it("keeps the caller's description beside the hint", () => {
    render(
      <>
        <p id="extra">En çok 20 harf.</p>
        <TextField label="Ad" hint="Kısa tut." aria-describedby="extra" />
      </>,
    );
    expect(screen.getByLabelText("Ad")).toHaveAccessibleDescription(/En çok 20 harf\./);
    expect(screen.getByLabelText("Ad")).toHaveAccessibleDescription(/Kısa tut\./);
  });

  it("takes typing", async () => {
    render(<TextField id="ad" label="Ad" />);
    await userEvent.type(screen.getByLabelText("Ad"), "enesoglu");
    expect(screen.getByLabelText("Ad")).toHaveValue("enesoglu");
  });
});
