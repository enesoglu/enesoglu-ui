import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CloseButton } from "../src/ui/close-button";

describe("CloseButton", () => {
  it("is called Close, or what it is told", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<CloseButton onClick={onClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<CloseButton aria-label="Kapat" />);
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
  });
});
