import { render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { LinkList } from "../src/ui/link-list";

describe("LinkList", () => {
  it("is a named navigation with one link for each place", () => {
    render(
      <LinkList
        label="İletişim"
        items={[
          { label: "E-posta", href: "mailto:a@example.com", meta: "a@example.com" },
          { label: "Hakkında", href: "/about", current: true },
        ]}
      />,
    );
    const links = within(screen.getByRole("navigation", { name: "İletişim" })).getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveTextContent("a@example.com");
    expect(links[0]).not.toHaveAttribute("aria-current");
    expect(links[1]).toHaveAttribute("aria-current", "page");
  });

  it("is only a list without a name", () => {
    render(<LinkList items={[{ label: "Hakkında", href: "/about" }]} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("says that a link goes to another site", () => {
    render(<LinkList externalLabel="(başka site)" items={[{ label: "GitHub", href: "https://github.com", external: true }]} />);
    expect(screen.getByRole("link", { name: "GitHub (başka site)" })).toHaveAttribute("rel", "noopener");
  });

  it("draws the link of a router", () => {
    const RouterLink = ({ to, ...rest }: ComponentProps<"a"> & { to: string }) => <a {...rest} data-to={to} />;
    render(<LinkList items={[{ label: "Hakkında", href: "/about", render: <RouterLink to="/about" /> }]} />);
    const link = screen.getByRole("link", { name: "Hakkında" });
    expect(link).toHaveAttribute("data-to", "/about");
    expect(link).toHaveClass("min-h-row");
  });
});
