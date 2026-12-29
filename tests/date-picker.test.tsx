import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "../src/ui/date-picker";
import { Form } from "../src/ui/form";

const form = () => document.querySelector("form")!;
const sent = () => new FormData(form()).get("date");
const box = () => screen.getByRole("textbox", { name: "Tarih" });

describe("DatePicker", () => {
  it("reads a typed date, writes it out when it is left, and sends it as year, month, day", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <DatePicker label="Tarih" name="date" locale="tr" onValueChange={onValueChange} />
      </form>,
    );
    await userEvent.type(box(), "4 12 2026");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-04");
    await userEvent.tab();
    expect(box()).toHaveValue("04.12.2026");
    expect(sent()).toBe("2026-12-04");
    await userEvent.clear(box());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(sent()).toBe("");
  });

  it("takes the finished day on Enter, so a year of two figures is sent with the form", async () => {
    const onSubmit = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(new FormData(event.currentTarget));
        }}
      >
        <DatePicker label="Tarih" name="date" />
      </form>,
    );
    await userEvent.type(box(), "24/12/26{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].get("date")).toBe("2026-12-24");
    expect(box()).toHaveValue("24/12/2026");
  });

  it("does not take the day on the Enter that ends what an IME is writing", async () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="Tarih" name="date" onValueChange={onValueChange} />);
    await userEvent.type(box(), "24/12/26");
    fireEvent.keyDown(box(), { key: "Enter", isComposing: true });
    expect(box()).toHaveValue("24/12/26");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(box()).toHaveValue("24/12/2026");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-24");
  });

  it("says what is wrong only after the field is left, and holds the form back", async () => {
    render(
      <form>
        <DatePicker label="Tarih" name="date" min="2026-06-01" problemText={(problem, limit) => `${problem} ${limit}`} />
      </form>,
    );
    await userEvent.type(box(), "31/06/2026");
    expect(box()).not.toHaveAccessibleDescription();
    expect(form().checkValidity()).toBe(false);
    await userEvent.tab();
    expect(box()).toHaveAccessibleDescription("unreadable");
    expect(sent()).toBe("");
    await userEvent.clear(box());
    await userEvent.type(box(), "01/05/2026");
    await userEvent.tab();
    expect(box()).toHaveAccessibleDescription("early 01/06/2026");
    await userEvent.clear(box());
    await userEvent.type(box(), "02/06/2026");
    expect(form().checkValidity()).toBe(true);
  });

  it("picks from the calendar, closes it and gives the focus back", async () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="Tarih" defaultValue="2026-12-24" openLabel="Takvimi aç" data-app="qr" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Takvimi aç" }));
    const dialog = await screen.findByRole("dialog", { name: "Takvimi aç" });
    expect(dialog).toHaveAttribute("data-app", "qr");
    await waitFor(() => expect(screen.getByRole("button", { name: /^Thursday,? 24 December 2026/ })).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-25");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(box()).toHaveValue("25/12/2026");
    await waitFor(() => expect(screen.getByRole("button", { name: "Takvimi aç" })).toHaveFocus());
  });

  it("writes out a value from outside and goes back to the first one on reset", async () => {
    const { rerender } = render(<DatePicker label="Tarih" value="2026-12-24" />);
    rerender(<DatePicker label="Tarih" value="2027-01-02" />);
    expect(box()).toHaveValue("02/01/2027");
    rerender(<DatePicker label="Tarih" value={null} />);
    expect(box()).toHaveValue("");
    rerender(
      <form>
        <DatePicker label="Tarih" name="date" defaultValue="2026-12-24" />
      </form>,
    );
    await userEvent.clear(box());
    fireEvent.reset(form());
    expect(box()).toHaveValue("24/12/2026");
    expect(sent()).toBe("2026-12-24");
  });

  it("writes the day out again when the language changes", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<DatePicker label="Tarih" value="2026-03-04" locale="en-GB" onValueChange={onValueChange} />);
    expect(box()).toHaveValue("04/03/2026");
    rerender(<DatePicker label="Tarih" value="2026-03-04" locale="en-US" onValueChange={onValueChange} />);
    expect(box()).toHaveValue("03/04/2026");
    expect(box()).toBeValid();
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("writes the day in the signs of a new language even when its figures read the same, and drops it when the value goes with the language", async () => {
    const { rerender } = render(<DatePicker label="Tarih" value="2026-12-24" locale="en-GB" />);
    expect(box()).toHaveValue("24/12/2026");
    rerender(<DatePicker label="Tarih" value="2026-12-24" locale="tr" />);
    expect(box()).toHaveValue("24.12.2026");
    rerender(<DatePicker label="Tarih" value={null} locale="en-US" />);
    expect(box()).toHaveValue("");
  });

  it("is found by the form around it, and forwards the ref", async () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Form messageFor={() => "Bir gün seç."}>
        {({ error }) => <DatePicker ref={ref} label="Tarih" name="date" required error={error("date")} />}
      </Form>,
    );
    fireEvent.submit(form());
    await waitFor(() => expect(ref.current).toHaveFocus());
    expect(ref.current).toHaveAccessibleDescription("Bir gün seç.");
    await userEvent.type(ref.current!, "24122026");
    await waitFor(() => expect(ref.current).toBeValid());
  });

  it("lets the form's error go when an unreadable date is typed over or cleared", async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        {({ error }) => <DatePicker label="Tarih" name="date" error={error("date")} />}
      </Form>,
    );
    await userEvent.type(box(), "31/06/2026");
    fireEvent.submit(form());
    expect(onSubmit).not.toHaveBeenCalled();
    expect(box()).toHaveAccessibleDescription("Write the date as 31/12/2026.");
    await userEvent.clear(box());
    await userEvent.type(box(), "24/12/20");
    await waitFor(() => expect(box()).not.toHaveAccessibleDescription());
    fireEvent.submit(form());
    expect(box()).toHaveAccessibleDescription("Write the date as 31/12/2026.");
    await userEvent.clear(box());
    await waitFor(() => expect(box()).toBeValid());
    expect(box()).not.toHaveAccessibleDescription();
    fireEvent.submit(form());
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].get("date")).toBe("");
  });
});
