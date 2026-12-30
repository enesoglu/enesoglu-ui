import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Breadcrumbs } from "../src/ui/breadcrumbs";

describe("Breadcrumbs", () => {
  it("is a named trail whose last crumb is the current page", () => {
    render(
      <Breadcrumbs
        label="Sayfa yolu"
        items={[
          { label: "Ayarlar", href: "/ayarlar" },
          { label: "Mağazalar", href: "/magazalar" },
          { label: "Örnek Market", current: true },
        ]}
      />,
    );
    const trail = within(screen.getByRole("navigation", { name: "Sayfa yolu" })).getAllByRole("listitem");
    expect(trail).toHaveLength(3);
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "/ayarlar");
    expect(links[1]).not.toHaveAttribute("aria-current");
    const current = screen.getByText("Örnek Market");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("gap-2");
    // the chevron belongs after each crumb rather than before the next
    expect(trail[0].querySelector("svg")).toBeInTheDocument();
    expect(trail[1].querySelector("svg")).toBeInTheDocument();
    expect(trail[2].querySelector("svg")).toBeNull();
  });

  it("moves its middle crumbs into a menu when the trail is long", async () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Ayarlar", href: "/ayarlar" },
          { label: "Mağazalar", href: "/magazalar" },
          { label: "Mart", href: "/mart" },
          { label: "Nisan", href: "/nisan" },
          { label: "Köşedeki dükkân", href: "/dukkan" },
          { label: "128. fiş", current: true },
        ]}
      />,
    );
    // the first crumb and the last two stay drawn
    expect(screen.getByRole("link", { name: "Ayarlar" })).toBeInTheDocument();
    expect(screen.getByText("Köşedeki dükkân")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Mağazalar" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "More pages" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Mağazalar" })).toHaveAttribute("href", "/magazalar");
    expect(within(menu).getByRole("menuitem", { name: "Nisan" })).toBeInTheDocument();
  });

  it("draws the link of a router", () => {
    const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...rest} data-to={to} href={to} />
    );
    render(
      <Breadcrumbs
        items={[
          { label: "Yıllar", render: <RouterLink to="/yıllar" /> },
          { label: "2026", current: true },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Yıllar" })).toHaveAttribute("data-to", "/yıllar");
  });

  it("says the current page only once", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Ayarlar", href: "/ayarlar" },
          { label: "Mağazalar", current: true },
        ]}
      />,
    );
    expect(screen.getByText("Mağazalar")).toHaveAttribute("aria-current", "page");
  });

  it("passes data-app to its overflow menu", async () => {
    render(
      <Breadcrumbs
        data-app="qr"
        items={[
          { label: "Ayarlar", href: "/ayarlar" },
          { label: "Mağazalar", href: "/magazalar" },
          { label: "Mart", href: "/mart" },
          { label: "Nisan", href: "/nisan" },
          { label: "Köşedeki dükkân", href: "/dukkan" },
          { label: "128. fiş", current: true },
        ]}
      />,
    );
    expect(screen.getByRole("navigation")).toHaveAttribute("data-app", "qr");
    await userEvent.click(screen.getByRole("button", { name: "More pages" }));
    expect(await screen.findByRole("menu")).toHaveAttribute("data-app", "qr");
  });
});
