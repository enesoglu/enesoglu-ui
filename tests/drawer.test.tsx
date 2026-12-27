import { DirectionProvider } from "@base-ui/react/direction-provider";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { Drawer, DrawerClose } from "../src/ui/drawer";

describe("Drawer", () => {
  it("opens with its title, words, content and buttons, and closes from inside", async () => {
    const onOpenChange = vi.fn();
    render(
      <Drawer
        trigger={<Button>Süz</Button>}
        title="Filtre"
        description="Kasım"
        closeLabel="Kapat"
        actions={<DrawerClose>Uygula</DrawerClose>}
        data-app="receipt"
        onOpenChange={onOpenChange}
      >
        İçerik
      </Drawer>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Süz" }));
    const drawer = await screen.findByRole("dialog", { name: "Filtre" });
    expect(drawer).toHaveAccessibleDescription("Kasım");
    expect(drawer).toHaveTextContent("İçerik");
    expect(drawer).toHaveAttribute("data-app", "receipt");
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Uygula" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false]);
  });

  it.each([
    ["ltr", "end", "right"],
    ["ltr", "start", "left"],
    ["rtl", "end", "left"],
    ["rtl", "start", "right"],
  ] as const)("in %s the %s side is swiped away to the %s", async (direction, side, swipe) => {
    render(
      <DirectionProvider direction={direction}>
        <Drawer defaultOpen title="Filtre" side={side} />
      </DirectionProvider>,
    );
    expect(await screen.findByRole("dialog")).toHaveAttribute("data-swipe-direction", swipe);
  });
});
