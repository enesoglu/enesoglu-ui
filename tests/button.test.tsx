import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";

describe("Button", () => {
  it("keeps a press on a busy button from its clickable parent", async () => {
    const onRow = vi.fn();
    render(
      <div onClick={onRow}>
        <Button busy>Kaydet</Button>
      </div>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onRow).not.toHaveBeenCalled();
    expect(screen.getByRole("button").className).not.toContain("active:scale");
  });

  it("labels itself and defaults to primary", () => {
    render(<Button>Kaydet</Button>);
    const button = screen.getByRole("button", { name: "Kaydet" });
    expect(button.className).toContain("bg-accent");
    expect(button.className).toContain("rounded-control");
  });

  it.each(["secondary", "quiet", "destructive"] as const)("kind %s has its own look", (kind) => {
    render(<Button kind={kind}>Sil</Button>);
    expect(screen.getByRole("button", { name: "Sil" })).not.toHaveClass("bg-accent");
  });

  it("swaps the label for the hopping dot while busy and ignores presses", async () => {
    const onClick = vi.fn();
    render(
      <Button busy disabled onClick={onClick}>
        Kaydet
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Kaydet" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByText("Kaydet")).toHaveClass("sr-only");
    expect(button.querySelector(".enesoglu-hop")).toBeInTheDocument();
  });

  it("passes its ref and disabled on to the element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} disabled>
        Kaydet
      </Button>,
    );
    expect(ref.current).toBe(screen.getByRole("button"));
    expect(ref.current).toBeDisabled();
  });
});
