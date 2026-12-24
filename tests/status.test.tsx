import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Status } from "../src/ui/status";

describe("Status", () => {
  it("pairs an accent dot with words", () => {
    render(<Status kind="ok">Kaydedildi</Status>);
    expect(screen.getByText("Kaydedildi")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("pairs an alert with error words", () => {
    render(<Status kind="error">Bağlantı koptu</Status>);
    expect(screen.getByRole("alert")).toHaveTextContent("Bağlantı koptu");
  });
});
