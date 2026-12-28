import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { CommandMenu, type CommandMenuProps } from "../src/ui/command-menu";

const add = vi.fn();
const setup = (props: Partial<CommandMenuProps> = {}) =>
  render(
    <CommandMenu
      label="Komutlar"
      closeLabel="Kapat"
      emptyLabel={(query) => `“${query}” yok`}
      resultsLabel={(count) => `${count} sonuç`}
      data-app="receipt"
      trigger={<Button>Ara</Button>}
      groups={[
        {
          label: "Yap",
          items: [
            { label: "Fiş ekle", keywords: "yeni fotoğraf", onSelect: add },
            { label: "Geri al", disabled: true, onSelect: add },
          ],
        },
        { label: "Git", items: [{ label: "Ayarlar", href: "/ayarlar" }] },
      ]}
      {...props}
    />,
  );
const names = () => screen.queryAllByRole("option").map((option) => option.textContent);
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

describe("CommandMenu", () => {
  it("opens with its key from anywhere, with focus in the field, and closes with it", async () => {
    setup();
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(await screen.findByRole("dialog", { name: "Komutlar" })).toHaveAttribute("data-app", "receipt");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Komutlar" })).toHaveFocus());
    expect(screen.getByRole("group", { name: "Yap" })).toBeInTheDocument();
    await userEvent.keyboard("{Control>}k{/Control}");
    await closed();
  });

  it("has no key when it is turned off", async () => {
    setup({ hotkey: null });
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("finds by every typed word in label and keywords, and says how many", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    await userEvent.type(await screen.findByRole("combobox"), "foto yeni");
    await waitFor(() => expect(names()).toEqual(["Fiş ekle"]));
    expect(screen.getByText("1 sonuç")).toBeInTheDocument();
    await userEvent.type(screen.getByRole("combobox"), "x");
    expect(await screen.findByText("“foto yenix” yok")).toBeInTheDocument();
    expect(names()).toEqual([]);
  });

  it("does the first match with Enter, closes, and starts empty the next time", async () => {
    add.mockClear();
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    await userEvent.type(await screen.findByRole("combobox"), "ekle{Enter}");
    expect(add).toHaveBeenCalledTimes(1);
    await closed();
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    expect(await screen.findByRole("combobox")).toHaveValue("");
    expect(names()).toHaveLength(3);
  });

  it("does not do a disabled command and makes real links", async () => {
    add.mockClear();
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    const disabled = await screen.findByRole("option", { name: "Geri al" });
    await userEvent.click(disabled, { pointerEventsCheck: 0 });
    await userEvent.type(screen.getByRole("combobox"), "geri{Enter}");
    expect(add).not.toHaveBeenCalled();
    await userEvent.clear(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "Ayarlar" })).toHaveAttribute("href", "/ayarlar");
  });

  it("leaves the search to the page without filter", async () => {
    const onQueryChange = vi.fn();
    setup({ filter: false, onQueryChange, loading: true, loadingLabel: "Aranıyor" });
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    await userEvent.type(await screen.findByRole("combobox"), "zz");
    expect(onQueryChange).toHaveBeenLastCalledWith("zz");
    expect(names()).toHaveLength(3);
    expect(screen.getAllByText("Aranıyor").length).toBeGreaterThan(0);
  });

  it("says that the words are gone when it closes, so the next opening has no old results", async () => {
    const onQueryChange = vi.fn();
    setup({ filter: false, onQueryChange });
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    await userEvent.type(await screen.findByRole("combobox"), "zz");
    await userEvent.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(onQueryChange).toHaveBeenLastCalledWith(""));
    onQueryChange.mockClear();
    await userEvent.click(screen.getByRole("button", { name: "Ara" }));
    expect(await screen.findByRole("combobox")).toHaveValue("");
    await userEvent.keyboard("{Escape}");
    await closed();
    expect(onQueryChange).not.toHaveBeenCalled();
  });
});
