import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { List, ListRow } from "../src/ui/list";

describe("List", () => {
  it("makes the title the link and the description its description", () => {
    render(
      <List aria-label="Receipts">
        <ListRow href="/7" title="Market" description="7 items" trailing="₺5" />
      </List>,
    );
    expect(screen.getByRole("list", { name: "Receipts" })).toContainElement(screen.getByRole("listitem"));
    const link = screen.getByRole("link", { name: "Market" });
    expect(link).toHaveAttribute("href", "/7");
    expect(link).toHaveAccessibleDescription("7 items");
  });

  it("is a button for an action, walked to with the keyboard and marked when current", async () => {
    const open = vi.fn();
    render(<ListRow title="Pantry" current onClick={open} />);
    const button = screen.getByRole("button", { name: "Pantry", current: true });
    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(open).toHaveBeenCalledOnce();
  });

  it("keeps the actions apart from the row", async () => {
    const open = vi.fn();
    const remove = vi.fn();
    render(<ListRow title="File" onClick={open} actions={<button onClick={remove}>Remove</button>} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(remove).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
  });

  it("takes the link of a router and has nothing to press without a target", () => {
    render(
      <>
        <ListRow title="Routed" render={<a href="/routed" data-router="" />} />
        <ListRow title="Read" />
      </>,
    );
    expect(screen.getByRole("link", { name: "Routed" })).toHaveAttribute("data-router");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("cannot be pressed when disabled", () => {
    render(
      <>
        <ListRow title="Link" href="/1" disabled />
        <ListRow title="Button" onClick={() => {}} disabled />
      </>,
    );
    expect(screen.getByRole("link", { name: "Link" })).not.toHaveAttribute("href");
    expect(screen.getByRole("button", { name: "Button" })).toBeDisabled();
  });
});
