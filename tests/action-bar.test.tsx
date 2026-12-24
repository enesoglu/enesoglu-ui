import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ActionBar, type BarAction } from "../src/ui/action-bar";

const move = vi.fn();
const action = (label: string, more: Partial<BarAction> = {}): BarAction => ({ label, icon: "folder", onSelect: () => {}, ...more });

function List({ actions = [action("Taşı", { onSelect: move }), action("Paylaş", { disabled: true }), action("Sil")] }) {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(count + 1)}>Seç</button>
      <ActionBar
        count={count}
        countLabel={(chosen) => `${chosen} seçili`}
        clearLabel="Bırak"
        moreLabel="Daha"
        onClear={() => setCount(0)}
        actions={actions}
      />
    </>
  );
}
const choose = () => userEvent.click(screen.getByRole("button", { name: "Seç" }));

describe("ActionBar", () => {
  it("comes with the first row, is named by the count and announces it", async () => {
    render(<List />);
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await choose();
    expect(screen.getByRole("toolbar", { name: "1 seçili" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 seçili");
    await choose();
    expect(screen.getByRole("toolbar", { name: "2 seçili" })).toBeInTheDocument();
  });

  it("is one tab stop with arrow keys inside", async () => {
    render(<List />);
    await choose();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Taşı" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(move).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Paylaş" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Paylaş" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("button", { name: "Bırak" })).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it.each(["{Escape}", "{ArrowLeft}{Enter}"])("lets go with %s and returns focus to the list", async (keys) => {
    render(<List />);
    await choose();
    await userEvent.tab();
    await userEvent.keyboard(keys);
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Seç" })).toHaveFocus();
  });

  it("puts what does not fit behind one more button", async () => {
    const onSelect = vi.fn();
    render(<List actions={["A", "B", "C", "D"].map((label) => action(label)).concat(action("E", { onSelect }))} />);
    await choose();
    expect(screen.getByRole("button", { name: "C" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "D" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Daha" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "E" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
