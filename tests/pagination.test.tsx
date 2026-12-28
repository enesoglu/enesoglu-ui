import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "../src/ui/pagination";

describe("Pagination", () => {
  it("walks with the words and the numbers, the current page behind the dot", async () => {
    const onPageChange = vi.fn();
    render(<Pagination label="Sayfalar" page={5} pageCount={12} onPageChange={onPageChange} />);
    const list = within(screen.getByRole("navigation", { name: "Sayfalar" })).getByRole("list");
    await userEvent.click(within(list).getByRole("button", { name: "6" }));
    expect(onPageChange).toHaveBeenLastCalledWith(6);
    const current = within(list).getByText("5");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("font-extrabold", "text-ink");
    expect(current).not.toHaveClass("font-medium");
    expect(current).not.toHaveClass("text-quiet");
    expect(current.querySelector("span")).toBeInTheDocument(); // the dot
    const other = within(list).getByRole("button", { name: "6" });
    expect(other).toHaveClass("font-medium", "text-quiet");
    expect(other).not.toHaveClass("font-extrabold");
    // a long row keeps its ends and hides its middle
    expect(within(list).queryByRole("button", { name: "8" })).toBeNull();
    expect(within(list).getByRole("button", { name: "First" })).toBeEnabled();
    expect(within(list).getByRole("button", { name: "Last" })).toBeEnabled();
  });

  it("makes real links with hrefFor", () => {
    render(<Pagination label="Aylar" page={4} pageCount={12} hrefFor={(page) => `/ay/${page}`} />);
    const list = within(screen.getByRole("navigation", { name: "Aylar" })).getByRole("list");
    expect(within(list).getByRole("link", { name: "5" })).toHaveAttribute("href", "/ay/5");
    expect(within(list).getByRole("link", { name: "Next" })).toHaveAttribute("href", "/ay/5");
    expect(within(list).getByRole("link", { name: "Last" })).toHaveAttribute("href", "/ay/12");
  });

  it("holds the ends still on the first and the last page", () => {
    const { rerender } = render(<Pagination label="Sayfalar" page={1} pageCount={9} onPageChange={() => {}} />);
    const list = within(screen.getByRole("navigation", { name: "Sayfalar" })).getByRole("list");
    expect(within(list).getByRole("button", { name: "First" })).toBeDisabled();
    expect(within(list).getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(within(list).getByRole("button", { name: "Next" })).toBeEnabled();
    rerender(<Pagination label="Sayfalar" page={9} pageCount={9} onPageChange={() => {}} />);
    expect(within(list).getByRole("button", { name: "Next" })).toBeDisabled();
    expect(within(list).getByRole("button", { name: "Last" })).toBeDisabled();
  });

  it("has no next page past the last one, and still leads back to it", async () => {
    const onPageChange = vi.fn();
    render(<Pagination label="Sayfalar" page={12} pageCount={9} onPageChange={onPageChange} />);
    for (const next of screen.getAllByRole("button", { name: "Next" })) expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Last" }));
    expect(onPageChange).toHaveBeenLastCalledWith(9);
  });

  it("draws every number when they all fit", () => {
    render(<Pagination label="Sayfalar" page={2} pageCount={4} onPageChange={() => {}} />);
    const list = within(screen.getByRole("navigation", { name: "Sayfalar" })).getByRole("list");
    for (const page of [1, 2, 3, 4]) {
      expect(within(list).getByRole("button", { name: String(page) })).toBeInTheDocument();
    }
  });

  it("draws nothing when there is one page", () => {
    const { container } = render(<Pagination label="Tek sayfa" page={1} pageCount={1} />);
    expect(container.querySelector("nav")).toBeNull();
  });

  it("says the line of a phone with its own words", () => {
    render(
      <Pagination
        label="Telefon"
        page={3}
        pageCount={12}
        hrefFor={(page) => `/sayfa/${page}`}
        pageOf={(page, count) => `Sayfa ${page} / ${count}`}
      />,
    );
    // the row a phone shows says what the app wants, beside the numbers a tablet shows
    expect(screen.getByText("Sayfa 3 / 12")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Previous" })).toHaveLength(2);
  });
});
