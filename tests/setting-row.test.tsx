import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SettingRow } from "../src/ui/setting-row";

describe("SettingRow", () => {
  it("shows its value and opens the editor with the keyboard", async () => {
    const onOpenChange = vi.fn();
    render(
      <SettingRow label="Shapes" value="Square" onOpenChange={(open) => onOpenChange(open)}>
        <input aria-label="Body" />
      </SettingRow>,
    );
    const row = screen.getByRole("button", { name: "Shapes" });
    expect(row).toHaveAccessibleDescription("Square");
    expect(row).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("Body")).toBeNull();
    row.focus();
    await userEvent.keyboard("{Enter}");
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.tab();
    expect(screen.getByLabelText("Body")).toHaveFocus();
  });

  it("is held by the app through open", async () => {
    render(
      <SettingRow label="Shapes" open={false}>
        <input aria-label="Body" />
      </SettingRow>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Shapes" }));
    expect(screen.queryByLabelText("Body")).toBeNull();
  });

  it("is a still group around a control when there is nothing to open", () => {
    render(<SettingRow label="Suggestions" value={<input type="checkbox" aria-label="Suggest" />} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("group", { name: "Suggestions" })).toContainElement(screen.getByRole("checkbox"));
  });

  it("says that it saves, what failed, and stays closed when disabled", async () => {
    const { rerender } = render(<SettingRow label="Note" value="Home" saving savingLabel="Kaydediliyor" />);
    expect(screen.getByRole("status")).toHaveTextContent("Kaydediliyor");
    expect(screen.queryByText("Home")).toBeNull();
    rerender(<SettingRow label="Note" value="Home" error="Not saved" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Not saved");
    rerender(
      <SettingRow label="Note" disabled>
        Editor
      </SettingRow>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Note" }));
    expect(screen.queryByText("Editor")).toBeNull();
  });
});
