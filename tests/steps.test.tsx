import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Steps } from "../src/ui/steps";

describe("Steps", () => {
  it("is a list whose current step is marked", () => {
    render(
      <Steps
        steps={[{ label: "Fotoğraf" }, { label: "Market" }, { label: "Toplam" }]}
        current={1}
      />,
    );
    const list = screen.getByRole("list");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]).not.toHaveAttribute("aria-current");
    expect(within(items[1]).getByText("Market")).toHaveClass("font-bold");
  });

  it("marks what is done with a check and the current one with the dot", () => {
    render(
      <Steps
        steps={[{ label: "Fotoğraf" }, { label: "Market" }, { label: "Toplam" }]}
        current={1}
      />,
    );
    const [done, now, upcoming] = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(done.querySelector("svg")).toBeInTheDocument();
    expect(now.querySelectorAll("span")[1]).toBeInTheDocument(); // the dot
    const currentMark = within(now).getByText("2");
    expect(currentMark).toHaveClass("flex", "gap-1.5", "font-bold", "text-ink");
    expect(currentMark).not.toHaveClass("grid");
    const upcomingMark = within(upcoming).getByText("3");
    expect(upcomingMark).toHaveClass("font-medium", "text-quiet");
    expect(upcomingMark).not.toHaveClass("font-bold");
    expect(upcomingMark).not.toHaveClass("text-ink");
  });

  it("draws the error icon and its word in the error colour", () => {
    render(
      <Steps
        steps={[{ label: "Toplam", error: "Okunamıyor" }]}
        current={0}
      />,
    );
    const step = within(screen.getByRole("list")).getAllByRole("listitem")[0];
    expect(step.querySelector("svg")).toBeInTheDocument();
    expect(within(step).getByText("Okunamıyor")).toHaveClass("text-error");
  });

  it("walks in a column when asked", () => {
    render(
      <Steps
        orientation="vertical"
        steps={[{ label: "Hesap" }, { label: "Adres" }]}
        current={0}
      />,
    );
    expect(screen.getByRole("list")).toHaveClass("flex-col");
  });
});
