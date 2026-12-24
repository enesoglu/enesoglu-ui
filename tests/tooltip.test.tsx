import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { IconButton } from "../src/ui/icon-button";
import { InfoTip, Tooltip } from "../src/ui/tooltip";

describe("Tooltip", () => {
  it("shows its words and keys on focus and hides them on escape", async () => {
    render(
      <Tooltip content="Geri al" shortcut="Ctrl Z">
        <IconButton aria-label="Geri al">↶</IconButton>
      </Tooltip>,
    );
    expect(screen.queryByText("Ctrl Z")).not.toBeInTheDocument();
    await userEvent.tab();
    expect(await screen.findByText("Ctrl Z")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geri al" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Ctrl Z")).not.toBeInTheDocument());
  });

  it("shows nothing when disabled", async () => {
    render(
      <Tooltip content="Kısayol" disabled delay={0}>
        <IconButton aria-label="Geri al">↶</IconButton>
      </Tooltip>,
    );
    await userEvent.tab();
    await userEvent.hover(screen.getByRole("button"));
    await new Promise((done) => setTimeout(done, 50));
    expect(screen.queryByText("Kısayol")).not.toBeInTheDocument();
  });
});

describe("InfoTip", () => {
  it("is a named button that opens what it explains", async () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <InfoTip ref={ref} label="Vergi hakkında" data-app="receipt">
        Fişten okunur.
      </InfoTip>,
    );
    const button = screen.getByRole("button", { name: "Vergi hakkında" });
    expect(ref.current).toBe(button);
    await userEvent.click(button);
    const tip = await screen.findByRole("dialog", { name: "Vergi hakkında" });
    expect(tip).toHaveAccessibleDescription("Fişten okunur.");
    expect(tip).toHaveAttribute("data-app", "receipt");
  });
});
