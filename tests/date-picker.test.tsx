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
});
