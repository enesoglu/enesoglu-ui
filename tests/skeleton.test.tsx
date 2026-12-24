import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "../src/ui/skeleton";

const hidden = (container: HTMLElement) => container.querySelector('[aria-hidden="true"]')!;

describe("Skeleton", () => {
  it("says what is loading and hides its lines", () => {
    const { container } = render(<Skeleton lines={4} label="Fişler yükleniyor" />);
    expect(screen.getByRole("status")).toHaveTextContent("Fişler yükleniyor");
    expect(hidden(container).children).toHaveLength(4);
  });

  it.each(["text", "rows", "table", "block"] as const)("has one hopping dot as %s, or none", (shape) => {
    const { container, rerender } = render(<Skeleton shape={shape} />);
    expect(container.querySelectorAll(".enesoglu-hop")).toHaveLength(1);
    rerender(<Skeleton shape={shape} dot={false} label="" />);
    expect(container.querySelectorAll(".enesoglu-hop")).toHaveLength(0);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("draws a heading row and the columns of a table", () => {
    const { container } = render(<Skeleton shape="table" lines={2} columns={4} />);
    expect(hidden(container).children).toHaveLength(3);
    expect(hidden(container).children[1].children).toHaveLength(4);
  });
});
