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
