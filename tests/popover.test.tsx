import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { Popover, PopoverClose } from "../src/ui/popover";

describe("Popover", () => {
  it("is named and described by its words, takes a ref and the app colour", async () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Popover ref={ref} data-app="qr" trigger={<Button>Sütunlar</Button>} title="Sütunlar" description="Tablo için">
        <PopoverClose>Tamam</PopoverClose>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Sütunlar" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    const popover = await screen.findByRole("dialog", { name: "Sütunlar" });
    expect(popover).toHaveAccessibleDescription("Tablo için");
    expect(popover).toHaveAttribute("data-app", "qr");
    expect(ref.current).toBe(popover);
    await userEvent.click(screen.getByRole("button", { name: "Tamam" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("has a cross only when it is given a name", async () => {
    const { rerender } = render(<Popover defaultOpen trigger={<Button>Aç</Button>} title="Bilgi" />);
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Kapat" })).not.toBeInTheDocument();
    rerender(<Popover defaultOpen trigger={<Button>Aç</Button>} title="Bilgi" closeLabel="Kapat" />);
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
  });

  it("leaves the open state to the page when controlled", async () => {
    const onOpenChange = vi.fn();
    render(<Popover open onOpenChange={onOpenChange} trigger={<Button>Aç</Button>} aria-label="Bilgi" />);
    await screen.findByRole("dialog", { name: "Bilgi" });
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("renders its trigger on the server", () => {
    expect(renderToString(<Popover trigger={<Button>Aç</Button>} title="Bilgi" />)).toContain("Aç");
  });
});
