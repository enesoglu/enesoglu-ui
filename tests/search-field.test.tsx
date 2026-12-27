import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { SearchField } from "../src/ui/search-field";

describe("SearchField", () => {
  it("is emptied by its cross and keeps the focus", async () => {
    const onValueChange = vi.fn();
    render(<SearchField aria-label="Fiş ara" clearLabel="Temizle" onValueChange={onValueChange} />);
    const input = screen.getByRole("searchbox", { name: "Fiş ara" });
    await userEvent.type(input, "un");
    expect(onValueChange).toHaveBeenLastCalledWith("un");
    await userEvent.click(screen.getByRole("button", { name: "Temizle" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith("");
  });

  it("uses the first Escape for itself and lets the second one through", async () => {
    const outside = vi.fn();
    render(
      <div onKeyDown={outside}>
        <SearchField defaultValue="un" />
      </div>,
    );
    await userEvent.click(screen.getByRole("searchbox", { name: "Search" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(outside).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(outside).toHaveBeenCalledOnce();
  });

  it("searches on Enter instead of submitting the form", async () => {
    const onSearch = vi.fn();
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <SearchField onSearch={onSearch} />
      </form>,
    );
    await userEvent.type(screen.getByRole("searchbox"), "süt{Enter}");
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("süt");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("says that it is loading and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(<SearchField ref={ref} label="Mağaza" />);
    expect(ref.current).toBe(screen.getByRole("searchbox", { name: "Mağaza" }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<SearchField ref={ref} label="Mağaza" loading loadingLabel="Aranıyor" />);
    expect(screen.getByRole("status")).toHaveTextContent("Aranıyor");
  });
});
