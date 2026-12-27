import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tabs } from "../src/ui/tabs";

describe("Tabs", () => {
  it("marks the current tab and shows its panel", async () => {
    render(
      <Tabs
        items={[
          { value: "acik", label: "Açık", content: "Açık işler" },
          { value: "kapali", label: "Kapalı", content: "Kapanan işler" },
        ]}
      />,
    );
    const list = screen.getByRole("tablist", { name: "Tabs" });
    expect(list).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Açık", selected: true })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Açık işler");
    await userEvent.click(screen.getByRole("tab", { name: "Kapalı" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Kapanan işler");
  });
});
