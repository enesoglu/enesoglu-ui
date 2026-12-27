import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "../src/ui/spinner";

describe("Spinner", () => {
  it("is a status with words, drawn only when motion is reduced", () => {
    render(<Spinner label="Yükleniyor" />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Yükleniyor");
    expect(screen.getByText("Yükleniyor")).toHaveClass("motion-safe:sr-only");
    expect(status.querySelector(".enesoglu-hop")).toBeInTheDocument();
  });

  it("draws the words when asked", () => {
    render(<Spinner label="Yükleniyor" showLabel />);
    expect(screen.getByText("Yükleniyor")).not.toHaveClass("motion-safe:sr-only");
  });

  it("always draws the words when large, with the dot after them", () => {
    render(<Spinner label="Fişler açılıyor" size="large" />);
    const status = screen.getByRole("status");
    expect(status.firstChild).toHaveTextContent("Fişler açılıyor");
    expect(status.lastChild).toHaveClass("enesoglu-hop");
  });
});
