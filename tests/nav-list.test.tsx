import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavList } from "../src/ui/nav-list";

describe("NavList", () => {
  it("is a named navigation whose current place carries the dot and aria-current", () => {
    render(
      <NavList
        aria-label="receipt yerleri"
        groups={[
          {
            label: "Fişler",
            items: [
              { label: "Kontrol", href: "/kontrol", count: 3, current: true },
              { label: "Bitti", href: "/bitti", count: 41 },
            ],
          },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "receipt yerleri" });
    const current = within(nav).getByRole("link", { name: "Kontrol 3" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("font-extrabold");
    expect(current.querySelector("span")).toBeInTheDocument(); // the dot
    expect(within(nav).getByRole("link", { name: "Bitti 41" })).not.toHaveAttribute("aria-current");
  });

  it("starts every row's words at one edge when one row has an icon", () => {
    render(
      <NavList
        aria-label="yerler"
        groups={[
          {
            items: [
              { label: "Mağazalar", href: "/magazalar", icon: "store" },
              { label: "Fişler", href: "/fisler" },
            ],
          },
        ]}
      />,
    );
    const rows = screen.getAllByRole("link");
    expect(rows[0].querySelector("svg")).toBeInTheDocument();
    expect(rows[1].querySelector("span.size-5")).toBeInTheDocument(); // the empty mark that keeps the edge
  });

  it("folds a group's rows behind its plus", async () => {
    const onOpenChange = vi.fn();
    render(
      <NavList
        aria-label="yerler"
        groups={[
          {
            label: "Ayarlar",
            collapsible: true,
            defaultOpen: false,
            onOpenChange,
            items: [{ label: "Kategoriler", href: "/kategoriler" }],
          },
        ]}
      />,
    );
    const group = screen.getByRole("button", { name: "Ayarlar" });
    expect(group).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Kategoriler" })).toBeNull();
    await userEvent.click(group);
    expect(group).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByRole("link", { name: "Kategoriler" })).toBeInTheDocument();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("draws the link of a router", () => {
    const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...rest} data-to={to} href={to} />
    );
    render(
      <NavList
        aria-label="yerler"
        groups={[
          {
            items: [{ label: "Yıllar", render: <RouterLink to="/yıllar" /> }],
          },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Yıllar" })).toHaveAttribute("data-to", "/yıllar");
  });
});
