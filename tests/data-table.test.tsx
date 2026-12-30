import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableColumn } from "../src/ui/data-table";

interface Row {
  id: string;
  name: string;
  price: number | null;
}

const rows: Row[] = [
  { id: "a", name: "Şeker", price: 20 },
  { id: "b", name: "Çay", price: null },
  { id: "c", name: "Zeytin", price: 9 },
  { id: "d", name: "Salça", price: 100 },
];

const columns: DataTableColumn<Row>[] = [
  { key: "name", header: "Name", cell: (row) => row.name, sortBy: (row) => row.name },
  { key: "price", header: "Price", cell: (row) => row.price, sortBy: (row) => row.price, numeric: true },
  { key: "note", header: "Note", cell: () => "x" },
];

const common = { caption: "Products", columns, rows, rowKey: (row: Row) => row.id, rowName: (row: Row) => row.name };
const names = () => screen.getAllByRole("rowheader").map((cell) => cell.textContent);
const heading = (name: string) => screen.getByRole("columnheader", { name });

describe("DataTable", () => {
  it("sorts both ways from the heading, with empty values last", async () => {
    render(<DataTable {...common} />);
    expect(names()).toEqual(["Şeker", "Çay", "Zeytin", "Salça"]);
    expect(heading("Price")).toHaveAttribute("aria-sort", "none");
    screen.getByRole("button", { name: "Price" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(names()).toEqual(["Zeytin", "Şeker", "Salça", "Çay"]);
    expect(heading("Price")).toHaveAttribute("aria-sort", "ascending");
    await userEvent.keyboard("{Enter}");
    expect(names()).toEqual(["Salça", "Şeker", "Zeytin", "Çay"]);
    expect(heading("Price")).toHaveAttribute("aria-sort", "descending");
    expect(heading("Note")).not.toHaveAttribute("aria-sort");
    expect(within(heading("Note")).queryByRole("button")).toBeNull();
  });

  it("sorts words by the alphabet of the locale", () => {
    render(<DataTable {...common} locale="tr" defaultSort={{ column: "name", direction: "ascending" }} />);
    expect(names()).toEqual(["Çay", "Salça", "Şeker", "Zeytin"]);
  });

  it("leaves held sorting and the order of the rows to the app", async () => {
    const onSortChange = vi.fn();
    render(<DataTable {...common} manualSort sort={{ column: "price", direction: "ascending" }} onSortChange={onSortChange} />);
    expect(names()).toEqual(["Şeker", "Çay", "Zeytin", "Salça"]);
    await userEvent.click(screen.getByRole("button", { name: "Price" }));
    expect(onSortChange).toHaveBeenCalledWith({ column: "price", direction: "descending" });
    expect(heading("Price")).toHaveAttribute("aria-sort", "ascending");
  });

  it("selects none, some and all rows and keeps rows of other pages", async () => {
    const onSelectedKeysChange = vi.fn();
    render(
      <DataTable
        {...common}
        selectable
        defaultSelectedKeys={["elsewhere"]}
        onSelectedKeysChange={onSelectedKeysChange}
        selectionActions={(keys) => <button>Delete {keys.length}</button>}
      />,
    );
    const all = screen.getByRole("checkbox", { name: "Select all rows" });
    expect(all).not.toBeChecked();
    await userEvent.click(screen.getByRole("checkbox", { name: "Select Çay" }));
    expect(all).toBePartiallyChecked();
    expect(screen.getByRole("button", { name: "Delete 2" })).toBeInTheDocument();
    await userEvent.click(all);
    expect(all).toBeChecked();
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(["elsewhere", "a", "b", "c", "d"]);
    await userEvent.click(all);
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(["elsewhere"]);
  });

  it("opens a row from its name or anywhere on it, but not from its checkbox", async () => {
    const open = vi.fn();
    render(<DataTable {...common} selectable onRowClick={open} />);
    await userEvent.click(screen.getByRole("button", { name: "Çay" }));
    expect(open).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("cell", { name: "20" }));
    expect(open).toHaveBeenLastCalledWith(rows[0]);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select Zeytin" }));
    expect(open).toHaveBeenCalledTimes(2);
  });

  it("says when it loads, is empty or failed, in the given words", () => {
    const { rerender } = render(<DataTable {...common} rows={[]} loading words={{ loading: "Yükleniyor", empty: "Boş" }} />);
    expect(screen.getByRole("status")).toHaveTextContent("Yükleniyor");
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Boş")).toBeNull();
    rerender(<DataTable {...common} rows={[]} words={{ empty: "Boş" }} />);
    expect(screen.getByRole("cell", { name: "Boş" })).toBeInTheDocument();
    rerender(<DataTable {...common} rows={[]} error="No connection" />);
    expect(screen.getByRole("alert")).toHaveTextContent("No connection");
    rerender(<DataTable {...common} loading />);
    expect(names()).toHaveLength(4);
  });

  it("keeps loading bars aligned with data columns when rows are selectable", () => {
    const { container } = render(<DataTable {...common} selectable loading rows={[]} />);
    const skeletonRows = [...container.querySelectorAll("tbody tr")];
    expect(skeletonRows).toHaveLength(4);
    for (const row of skeletonRows) {
      const cells = [...row.querySelectorAll("td")];
      expect(cells).toHaveLength(columns.length + 1);
      expect(cells[0].querySelector("span")).toBeNull();
      expect(cells[1].querySelector("span")).not.toBeNull();
      expect(cells[2].querySelector("span")).toHaveClass("ms-auto");
      expect(cells[3].querySelector("span")).not.toBeNull();
    }
  });
});
