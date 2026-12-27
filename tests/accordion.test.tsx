import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Accordion, Disclosure } from "../src/ui/accordion";

describe("Accordion", () => {
  it("opens one row at a time with the keyboard", async () => {
    render(
      <Accordion
        items={[
          { label: "Nerede okunur", content: "First words" },
          { label: "Nerede durur", content: "Second words" },
        ]}
      />,
    );
    const first = screen.getByRole("button", { name: "Nerede okunur" });
    expect(first).toHaveAttribute("aria-expanded", "false");
    first.focus();
    await userEvent.keyboard("{Enter}");
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("First words")).toBeInTheDocument();
    expect(screen.queryByText("Second words")).toBeNull();
  });

  it("opens several at once and reports the open rows", async () => {
    const onValueChange = vi.fn();
    render(
      <Accordion
        multiple
        defaultValue={[1]}
        onValueChange={onValueChange}
        items={[
          { label: "Bir", content: "One" },
          { label: "İki", content: "Two" },
        ]}
      />,
    );
    expect(screen.getByText("Two")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Bir" }));
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith([1, 0]);
  });

  it("keeps its words for the browser's find-in-page while closed", () => {
    render(
      <Accordion
        findInPage
        items={[{ label: "Satırlar", content: "The hidden words" }]}
      />,
    );
    // the panel stays in the DOM, hidden until the browser's search finds it
    expect(screen.getByText("The hidden words")).toBeInTheDocument();
  });

  it("stays closed when the row is off", async () => {
    render(<Accordion items={[{ label: "Kapalı", content: "Nothing", disabled: true }]} />);
    const row = screen.getByRole("button", { name: "Kapalı" });
    expect(row).toHaveAttribute("disabled");
    await userEvent.click(row);
    expect(screen.queryByText("Nothing")).toBeNull();
  });

  it("is held by the app through value", () => {
    render(
      <Accordion
        value={[0]}
        items={[
          { label: "Bir", content: "One" },
          { label: "İki", content: "Two" },
        ]}
      />,
    );
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.queryByText("Two")).toBeNull();
  });
});

describe("Disclosure", () => {
  it("is one row that opens in place", async () => {
    function Held() {
      const [open, setOpen] = useState(false);
      return (
        <Disclosure label="Yılı sil" open={open} onOpenChange={setOpen}>
          The words inside
        </Disclosure>
      );
    }
    render(<Held />);
    const row = screen.getByRole("button", { name: "Yılı sil" });
    await userEvent.click(row);
    expect(screen.getByText("The words inside")).toBeInTheDocument();
    // the row keeps its heading in the page outline
    expect(row.closest("h3")).toBeInTheDocument();
  });
});
