import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeader, TableRow } from "../src/ui/table";

const table = (
  <Table caption="Items">
    <TableHead>
      <TableRow>
        <TableHeader>Item</TableHeader>
        <TableHeader numeric>Total</TableHeader>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableHeader scope="row">Bread</TableHeader>
        <TableCell numeric>₺15</TableCell>
      </TableRow>
    </TableBody>
    <TableFoot>
      <TableRow>
        <TableCell colSpan={2}>₺15 in all</TableCell>
      </TableRow>
    </TableFoot>
  </Table>
);

afterEach(() => vi.unstubAllGlobals());

describe("Table", () => {
  it("is named by its caption and has headings for columns and rows", () => {
    render(table);
    expect(screen.getByRole("table", { name: "Items" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Item", "Total"]);
    expect(screen.getByRole("rowheader", { name: "Bread" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "₺15" })).toHaveClass("text-end", "tabular-nums");
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("takes focus and a name only when it is wider than its place", () => {
    let measure = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          measure = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    render(table);
    const box = screen.getByRole("table").parentElement!;
    Object.defineProperty(box, "scrollWidth", { value: 600 });
    Object.defineProperty(box, "clientWidth", { value: 300 });
    act(() => measure());
    expect(screen.getByRole("region", { name: "Items" })).toHaveAttribute("tabindex", "0");
  });
});
