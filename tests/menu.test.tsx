import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { Menu, type MenuItem } from "../src/ui/menu";

const open = async (items: MenuItem[]) => {
  render(<Menu trigger={<Button>İşlemler</Button>} items={items} data-app="qr" />);
  await userEvent.click(screen.getByRole("button", { name: "İşlemler" }));
  return screen.findByRole("menu", { name: "İşlemler" });
};
const closed = () => waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());

describe("Menu", () => {
  it("does what was picked and closes", async () => {
    const onSelect = vi.fn();
    const menu = await open([{ label: "Düzenle", onSelect }]);
    expect(menu).toHaveAttribute("data-app", "qr");
    await userEvent.click(screen.getByRole("menuitem", { name: "Düzenle" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    await closed();
  });

  it("does nothing on a disabled row, even when it is a link", async () => {
    const onSelect = vi.fn();
    await open([{ label: "Aç", href: "/ac", disabled: true, onSelect }]);
    const row = screen.getByRole("menuitem", { name: "Aç" });
    expect(row).toHaveAttribute("aria-disabled", "true");
    expect(row).not.toHaveAttribute("href");
    await userEvent.click(row, { pointerEventsCheck: 0 });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("makes real links, also through a router's element", async () => {
    await open([
      { label: "Rehber", href: "/rehber" },
      { label: "Ayarlar", render: <a href="/ayarlar" data-router="" /> },
    ]);
    expect(screen.getByRole("menuitem", { name: "Rehber" })).toHaveAttribute("href", "/rehber");
    expect(screen.getByRole("menuitem", { name: "Ayarlar" })).toHaveAttribute("data-router");
  });

  it("stays open while settings are switched", async () => {
    const onCheckedChange = vi.fn();
    await open([{ type: "check", label: "Vergi", defaultChecked: true, onCheckedChange }]);
    const row = screen.getByRole("menuitemcheckbox", { name: "Vergi" });
    expect(row).toHaveAttribute("aria-checked", "true");
    await userEvent.click(row);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(row).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("picks one choice, names the group and closes", async () => {
    const onValueChange = vi.fn();
    await open([
      {
        type: "choice",
        label: "Sırala",
        defaultValue: "tarih",
        onValueChange,
        options: [
          { value: "tarih", label: "Tarih" },
          { value: "tutar", label: "Tutar" },
        ],
      },
    ]);
    const group = screen.getByRole("group", { name: "Sırala" });
    expect(within(group).getByRole("menuitemradio", { name: "Tarih" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(within(group).getByRole("menuitemradio", { name: "Tutar" }));
    expect(onValueChange).toHaveBeenCalledWith("tutar");
    await closed();
  });

  it("opens a submenu with the right arrow and goes back with the left", async () => {
    await open([{ type: "more", label: "Dışa aktar", items: [{ label: "PDF" }] }]);
    const parent = screen.getByRole("menuitem", { name: "Dışa aktar" });
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(parent).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}");
    const child = await screen.findByRole("menuitem", { name: "PDF" });
    await waitFor(() => expect(child).toHaveFocus());
    expect(child.closest("[role=menu]")).toHaveAttribute("data-app", "qr");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(parent).toHaveFocus());
    expect(parent).toHaveAttribute("aria-expanded", "false");
  });

  it("jumps to a row by its letters", async () => {
    await open([{ label: "Aç" }, { label: <b>Sil</b>, textValue: "Sil" }]);
    await userEvent.keyboard("s");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Sil" })).toHaveFocus());
  });
});
