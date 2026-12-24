import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { PasswordField } from "../src/ui/password-field";

describe("PasswordField", () => {
  it("shows and hides the letters and keeps the cursor in the field", async () => {
    render(<PasswordField label="Şifre" showLabel="Şifreyi göster" autoComplete="new-password" />);
    const input = screen.getByLabelText("Şifre");
    const eye = screen.getByRole("button", { name: "Şifreyi göster" });
    await userEvent.type(input, "gizli");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveAttribute("autocomplete", "new-password");
    await userEvent.click(eye);
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(input).toHaveValue("gizli");
    expect(input).toHaveFocus();
    expect(eye).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(eye);
    expect(input).toHaveAttribute("type", "password");
  });

  it("hides the letters when the form is sent", () => {
    const onRevealedChange = vi.fn();
    render(
      <form onSubmit={(event) => event.preventDefault()}>
        <PasswordField label="Şifre" defaultRevealed onRevealedChange={onRevealedChange} />
      </form>,
    );
    fireEvent.submit(document.querySelector("form")!);
    expect(screen.getByLabelText("Şifre")).toHaveAttribute("type", "password");
    expect(onRevealedChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("does not submit the form with the eye, and follows `revealed` when controlled", async () => {
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <PasswordField label="Şifre" revealed={false} />
      </form>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Şifre")).toHaveAttribute("type", "password");
  });

  it("forwards the ref and speaks the error", () => {
    const ref = createRef<HTMLInputElement>();
    render(<PasswordField ref={ref} label="Şifre" error="Yanlış şifre." disabled />);
    expect(ref.current).toBe(screen.getByLabelText("Şifre"));
    expect(ref.current).toHaveAccessibleDescription("Yanlış şifre.");
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
