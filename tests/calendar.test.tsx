import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addDays, addMonths, readDay, writeDay } from "../src/lib/dates";
import { Calendar } from "../src/ui/calendar";

const day = (name: string | RegExp) => screen.getByRole("button", { name });
const title = () => document.querySelector("p")!.textContent;

describe("dates", () => {
  it("adds days and months without a clock", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30"); // the clocks change in Europe
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
  });

  it.each([
    ["24/12/2026", "en-GB", "2026-12-24"],
    ["12/24/2026", "en-US", "2026-12-24"],
    ["24.12.2026", "tr", "2026-12-24"],
    ["24 12 2026", "tr", "2026-12-24"],
    ["24122026", "tr", "2026-12-24"],
    ["1-2-2026", "en-GB", "2026-02-01"],
    ["2026-12-24", "tr", "2026-12-24"],
    ["31/06/2026", "en-GB", undefined],
    ["24/12/20", "en-GB", undefined],
    ["24/12", "en-GB", undefined],
    ["next week", "en-GB", undefined],
  ])("reads %s in %s", (text, locale, expected) => {
    expect(readDay(text, locale)).toBe(expected);
  });

  it("takes a short year only from a finished date", () => {
    expect(readDay("24/12/26", "en-GB", true)).toBe("2026-12-24");
    expect(readDay("241226", "en-GB")).toBeUndefined();
    expect(readDay("241226", "en-GB", true)).toBe("2026-12-24");
    expect(writeDay("2026-12-04", "tr")).toBe("04.12.2026");
  });
});

describe("Calendar", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 24, 12) });
  });
  afterEach(() => vi.useRealTimers());

  it("opens on the month of today, marks it, and picks a day", async () => {
    const onValueChange = vi.fn();
    render(<Calendar onValueChange={onValueChange} todayLabel="bugün" />);
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
    expect(day(/, bugün$/)).toHaveAttribute("aria-current", "date");
    expect(day(/, bugün$/)).toHaveTextContent("24");
    await userEvent.click(day(/^Tuesday,? 29 December 2026/));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2026-12-29");
    expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent("29");
  });

  it("walks with the keyboard over the end of a month and stays inside the limits", async () => {
    render(<Calendar defaultValue="2026-12-29" max="2027-02-10" />);
    day(/^Tuesday,? 29 December 2026/).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(day(/^Tuesday,? 5 January 2027/)).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(day(/^Monday,? 4 January 2027/)).toHaveFocus();
    await userEvent.keyboard("{PageDown}{PageDown}");
    expect(day(/^Wednesday,? 10 February 2027/)).toHaveFocus();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    await userEvent.keyboard("{Shift>}{PageUp}{/Shift}");
    expect(title()).toBe("February 2026");
  });

  it("does not pick a day that is off", async () => {
    const onValueChange = vi.fn();
    render(<Calendar disabledDates={["2026-12-25"]} min="2026-12-10" onValueChange={onValueChange} />);
    await userEvent.click(day(/^Friday,? 25 December 2026/));
    await userEvent.click(day(/^Wednesday,? 9 December 2026/));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(day(/^Friday,? 25 December 2026/)).toHaveAttribute("aria-disabled", "true");
  });

  it("starts the week on the given day and speaks another language", () => {
    const { rerender } = render(<Calendar locale="tr" />);
    const columns = () => screen.getAllByRole("columnheader").map((column) => column.getAttribute("abbr"));
    expect(columns()[0]).toBe("Pazartesi");
    expect(title()).toBe("Aralık 2026");
    rerender(<Calendar weekStartsOn={0} />);
    expect(columns()[0]).toBe("Sunday");
  });

  it("follows a value from outside to its month", () => {
    const { rerender } = render(<Calendar value="2026-12-29" />);
    rerender(<Calendar value="2027-05-02" />);
    expect(title()).toBe("May 2027");
  });
});
