import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tag } from "../src/ui/tag";

describe("Tag", () => {
  it("has a cross named after its words, for the keyboard too", async () => {
    const remove = vi.fn();
    render(
      <Tag onRemove={remove} removeLabel="Kaldır:">
        Market
      </Tag>,
    );
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Kaldır: Market" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(remove).toHaveBeenCalledOnce();
  });

  it("has no cross without onRemove and a dead one when disabled", () => {
    const { rerender } = render(<Tag>Market</Tag>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <Tag onRemove={() => {}} disabled>
        Market
      </Tag>,
    );
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
