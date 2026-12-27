import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ShareBar } from "../src/ui/share-bar";

const items = [
  { label: "Bakery", value: 10 },
  { label: "Pantry", value: 60 },
  { label: "Fish", value: 5 },
  { label: "Fruit", value: 25 },
];
const texts = () => screen.getAllByRole("listitem").map((row) => row.textContent);

describe("ShareBar", () => {
  it("lists the parts from the largest with amount and share, the longest bar full", () => {
    const { container } = render(<ShareBar label="Spending" items={items} />);
    expect(screen.getByRole("list", { name: "Spending" })).toBeInTheDocument();
    expect(texts()).toEqual(["Pantry6060.0%", "Fruit2525.0%", "Bakery1010.0%", "Fish55.0%"]);
    expect(container.querySelector('[data-part="Pantry"]')).toHaveAttribute("width", "100%");
    expect(container.querySelector('[data-part="Fruit"]')!.getAttribute("width")).toMatch(/^41\.6/);
  });

  it("adds up what does not fit and takes shares of a given total", () => {
    render(<ShareBar label="Spending" items={items} max={3} otherLabel="Diğer" total={200} formatShare={(share) => `%${share * 100}`} />);
    expect(texts()).toEqual(["Pantry60%30", "Fruit25%12.5", "Diğer15%7.5"]);
  });

  it("opens a part and draws no bar for nothing", async () => {
    const open = vi.fn();
    const { container } = render(
      <ShareBar label="Spending" items={[{ label: "Pantry", value: 0, onClick: open }, { label: "Fish", value: 0, href: "/fish" }]} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Pantry" }));
    expect(open).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Fish" })).toHaveAttribute("href", "/fish");
    expect(container.querySelector("[data-part]")).toBeNull();
    expect(texts()[0]).toBe("Pantry00.0%");
  });
});
