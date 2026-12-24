import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Link } from "../src/ui/link";

describe("Link", () => {
  it("is a link with its words and takes native attributes", () => {
    render(
      <Link href="/about" title="About the app">
        About the app
      </Link>,
    );
    const link = screen.getByRole("link", { name: "About the app" });
    expect(link).toHaveAttribute("href", "/about");
    expect(link).toHaveAttribute("title", "About the app");
    expect(link).toHaveClass("decoration-edge", "text-ink");
    expect(link).not.toHaveClass("decoration-line");
  });

  it("uses quiet grey without clashing with ink when quiet", () => {
    render(
      <Link href="/last" quiet>
        Look at the last one
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Look at the last one" });
    expect(link).toHaveClass("text-quiet");
    expect(link).not.toHaveClass("text-ink");
  });

  it("says that it goes to another site and keeps the same tab", () => {
    render(
      <Link href="https://github.com" external externalLabel="(başka site)">
        github.com
      </Link>,
    );
    const link = screen.getByRole("link", { name: "github.com (başka site)" });
    expect(link).toHaveAttribute("rel", "noopener");
    expect(link).not.toHaveAttribute("target");
    // no visible space node after the external arrow
    expect(link.childNodes).toHaveLength(3);
    expect(link.lastElementChild).toHaveClass("sr-only");
  });

  it("draws the link of a router with the classes of a link", () => {
    const RouterLink = ({ to, ...rest }: { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...rest} data-to={to} href={to} />
    );
    render(
      <Link render={<RouterLink to="/about" />}>About the app</Link>,
    );
    const link = screen.getByRole("link", { name: "About the app" });
    expect(link).toHaveAttribute("data-to", "/about");
    expect(link).toHaveClass("underline");
  });
});
