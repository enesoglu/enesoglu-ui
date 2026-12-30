import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toolbar } from "../src/ui/toolbar";

const items = [
  { label: "Kontrol", icon: "check" as const, onSelect: () => {} },
  { label: "Kopyala", onSelect: () => {} },
  { label: "Yazdır", icon: "print" as const, onSelect: () => {}, disabled: true },
  { label: "Sil", onSelect: () => {}, destructive: true },
];

describe("Toolbar", () => {
  it("is one named row of actions that do what they say", async () => {
    const onSelect = vi.fn();
    render(
      <Toolbar label="İşlemler" items={items.map((item, index) => (index === 0 ? { ...item, onSelect } : item))} />,
    );
    const toolbar = screen.getByRole("toolbar", { name: "İşlemler" });
    expect(within(toolbar).getAllByRole("button")).toHaveLength(4);
    await userEvent.click(within(toolbar).getByRole("button", { name: "Kontrol" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("is one tab stop, and the arrow keys walk it and step over what is off", async () => {
    render(<Toolbar label="İşlemler" items={items} />);
    const buttons = screen.getAllByRole("button");
    // one place for Tab, at the first action
    expect(buttons.filter((button) => button.tabIndex === 0)).toHaveLength(1);
    const first = screen.getByRole("button", { name: "Kontrol" });
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Kopyala" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    // the disabled action is stepped over
    expect(screen.getByRole("button", { name: "Sil" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Sil" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(first).toHaveFocus();
  });

  it("keeps its place when an action is pressed by pointer", async () => {
    render(<Toolbar label="İşlemler" items={items} />);
    const last = screen.getByRole("button", { name: "Sil" });
    await userEvent.click(last);
    expect(last).toHaveFocus();
    // the row keeps one tab stop, now at the action that was pressed
    expect(last.tabIndex).toBe(0);
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Kontrol" })).toHaveFocus();
  });

  it("draws what cannot be undone in the error colour", () => {
    render(<Toolbar label="İşlemler" items={items} />);
    expect(screen.getByRole("button", { name: "Sil" })).toHaveClass("text-error");
    expect(screen.getByRole("button", { name: "Kopyala" })).toHaveClass("text-quiet");
  });

  it("passes data-app to its overflow menu", async () => {
    const { rerender } = render(<Toolbar label="İşlemler" items={items} data-app="qr" />);
    const toolbar = screen.getByRole("toolbar", { name: "İşlemler" });
    Object.defineProperty(toolbar, "clientWidth", { value: 200, configurable: true });
    for (const button of within(toolbar).getAllByRole("button")) {
      Object.defineProperty(button, "offsetWidth", { value: 100, configurable: true });
    }
    rerender(<Toolbar label="İşlemler" items={[...items]} data-app="qr" />);
    await userEvent.click(screen.getByRole("button", { name: "More" }));
    expect(await screen.findByRole("menu")).toHaveAttribute("data-app", "qr");
  });
});
