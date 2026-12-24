import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "../src/ui/page-header";

describe("PageHeader", () => {
  it("is a banner with the title as the one heading of level one", () => {
    render(
      <PageHeader
        title="Fişler"
        description="Okunan her fotoğraf burada bir satır olur."
        actions={<button type="button">Ekle</button>}
      />,
    );
    const banner = screen.getByRole("banner");
    expect(screen.getByRole("heading", { level: 1, name: "Fişler" })).toBeInTheDocument();
    expect(banner).toContainElement(screen.getByText("Okunan her fotoğraf burada bir satır olur."));
    expect(banner).toContainElement(screen.getByRole("button", { name: "Ekle" }));
  });

  it("carries the level the page asks for", () => {
    render(<PageHeader title="Mağazalar" level={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Mağazalar" })).toBeInTheDocument();
  });

  it("draws the back link of a router with a chevron", () => {
    const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...rest} data-to={to} href={to} />
    );
    render(<PageHeader title="Mağazalar" back={{ label: "Ayarlar", render: <RouterLink to="/ayarlar" /> }} />);
    const back = screen.getByRole("link", { name: "Ayarlar" });
    expect(back).toHaveAttribute("data-to", "/ayarlar");
    expect(back.querySelector("svg")).toBeInTheDocument();
  });
});
