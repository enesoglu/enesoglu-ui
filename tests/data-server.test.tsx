// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BarChart } from "../src/ui/bar-chart";
import { DataTable } from "../src/ui/data-table";
import { LineChart } from "../src/ui/line-chart";
import { ShareBar } from "../src/ui/share-bar";
import { Stat } from "../src/ui/stat";

/** Nothing here measures or needs a window: the HTML of a server is already the whole picture. */
describe("data parts on a server", () => {
  it("draws the charts", () => {
    expect(renderToString(<BarChart label="A" data={[{ label: "Nov", value: 5 }]} />)).toContain("<rect");
    expect(renderToString(<LineChart label="A" labels={["1", "2"]} series={[{ label: "A", values: [1, 2] }]} />)).toContain("L100 0");
    expect(renderToString(<ShareBar label="A" items={[{ label: "Pantry", value: 5 }]} />)).toContain("100.0%");
  });

  it("writes the figure and the sorted rows", () => {
    expect(renderToString(<Stat label="Total" value={1284} />)).toContain("1,284");
    const html = renderToString(
      <DataTable
        caption="Numbers"
        columns={[{ key: "n", header: "N", cell: (row: number) => `n${row}`, sortBy: (row) => row }]}
        rows={[2, 1]}
        rowKey={String}
        defaultSort={{ column: "n", direction: "ascending" }}
      />,
    );
    expect(html.indexOf("n1")).toBeLessThan(html.indexOf("n2"));
  });
});
