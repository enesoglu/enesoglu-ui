import { render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "../src/ui/empty-state";

describe("EmptyState", () => {
  it("is a heading, a sentence and its actions", () => {
    render(
      <EmptyState
        title="Henüz fiş yok"
        description="Fotoğraf çek."
        action={<button>Fiş ekle</button>}
        secondaryAction={<button>İçe aktar</button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Henüz fiş yok" })).toBeInTheDocument();
    expect(screen.getByText("Fotoğraf çek.")).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Fiş ekle", "İçe aktar"]);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("has a first level title as a page, unless a level is given", () => {
    const { rerender } = render(<EmptyState size="page" title="Boş" />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    rerender(<EmptyState size="page" level={3} title="Boş" />);
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument();
  });

  it("announces the words but not the buttons", () => {
    render(<EmptyState announce="status" title="Sonuç yok" action={<button>Temizle</button>} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Sonuç yok");
    expect(within(status).queryByRole("button")).not.toBeInTheDocument();
  });

  it("lets code focus the title", () => {
    const title = createRef<HTMLHeadingElement>();
    render(<EmptyState titleRef={title} title="Boş" />);
    title.current?.focus();
    expect(screen.getByRole("heading")).toHaveFocus();
  });
});
