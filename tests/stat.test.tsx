import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stat } from "../src/ui/stat";

const lira = (value: number) => `₺${value.toFixed(2)}`;

describe("Stat", () => {
  it("groups the figure under its label and says the change in words", () => {
    const { rerender } = render(<Stat label="Total" value={1284} change={-12} />);
    const stat = screen.getByRole("group", { name: "Total" });
    expect(stat).toHaveTextContent("1,284");
    expect(stat).toHaveTextContent("12 less");
    rerender(<Stat label="Total" value={1284} change={0} />);
    expect(stat).toHaveTextContent("No change");
    rerender(<Stat label="Total" value={1284} change={3} format={lira} changeText={(_, amount) => `${amount} fazla`} />);
    expect(stat).toHaveTextContent("₺3.00 fazla");
  });

  it("rolls to a new figure and tells screen readers only the figure", () => {
    const { rerender, container } = render(<Stat label="Total" value={99} format={lira} />);
    const shown = () => [...container.querySelectorAll("[data-digit]")].map((digit) => digit.getAttribute("data-digit")).join("");
    expect(shown()).toBe("9900");
    const units = container.querySelectorAll("[data-digit]")[1];
    rerender(<Stat label="Total" value={120.5} format={lira} />);
    expect(screen.getByText("₺120.50")).toHaveClass("sr-only");
    expect(shown()).toBe("12050");
    // the same strip slid from 9 to 0: the units did not become the tens
    expect(units).toHaveAttribute("data-digit", "0");
    expect(container.querySelector("[data-digit]")!.closest('[aria-hidden="true"]')).not.toBeNull();
    rerender(<Stat label="Total" value={7} format={lira} animate={false} />);
    expect(shown()).toBe("");
    expect(screen.getByText("₺7.00")).not.toHaveClass("sr-only");
  });

  it("holds the place while loading and writes a missing figure", () => {
    const { rerender } = render(<Stat label="Total" value={null} loading loadingLabel="Yükleniyor" />);
    expect(screen.getByRole("group")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Yükleniyor")).toBeInTheDocument();
    rerender(<Stat label="Total" value={null} missing="None yet" />);
    expect(screen.getByText("None yet")).toBeInTheDocument();
  });
});
