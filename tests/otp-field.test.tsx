import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OtpField } from "../src/ui/otp-field";

const values = () => screen.getAllByRole<HTMLInputElement>("textbox").map((input) => input.value).join("");

describe("OtpField", () => {
  it("walks on by itself, reports the whole code and gives it to the form", async () => {
    const onComplete = vi.fn();
    render(
      <form>
        <OtpField label="Kod" name="code" length={4} onComplete={onComplete} slotLabel={(position) => `${position}. rakam`} />
      </form>,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Kod" }), "12a34");
    expect(values()).toBe("1234");
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("1234");
    expect(screen.getByRole("textbox", { name: "4. rakam" })).toHaveFocus();
    expect(new FormData(document.querySelector("form")!).get("code")).toBe("1234");
  });

  it("fills every place from one paste", async () => {
    render(<OtpField label="Kod" />);
    await userEvent.click(screen.getByRole("textbox", { name: "Kod" }));
    await userEvent.paste("482 913");
    expect(values()).toBe("482913");
  });

  it("takes the last figure back with Backspace", async () => {
    render(<OtpField label="Kod" length={4} defaultValue="12" />);
    await userEvent.click(screen.getAllByRole("textbox")[2]);
    await userEvent.keyboard("{Backspace}");
    expect(values()).toBe("1");
  });

  it("can be hidden, and speaks its error", () => {
    render(<OtpField label="PIN" length={4} mask error="Yanlış PIN." />);
    const first = screen.getByLabelText("PIN", { selector: "input[type=password]" });
    expect(first).toHaveAccessibleDescription("Yanlış PIN.");
    expect(first).toBeInvalid();
    expect(document.querySelectorAll("input[type=password]")).toHaveLength(4);
  });
});
