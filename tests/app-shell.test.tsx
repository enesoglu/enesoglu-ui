import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { AppShell } from "../src/ui/app-shell";
import { NavList } from "../src/ui/nav-list";

const sections = [
  { label: "Fişler", href: "/fisler", current: true, count: 3 },
  { label: "Harcama", href: "/harcama" },
];

/** The link of a router: the page changes, the shell stays. */
const RouterLink = (props: ComponentProps<"a">) => (
  <a
    {...props}
    onClick={(event) => {
      event.preventDefault();
      props.onClick?.(event);
    }}
  />
);

describe("AppShell", () => {
  it("comes first with the skip link, then the banner with its sections", () => {
    const { container } = render(
      <AppShell app="receipt" sections={sections} mainId="sayfa">
        <div id="sayfa">The page</div>
      </AppShell>,
    );
    // the skip link is the very first thing inside the shell
    const shell = container.firstElementChild as HTMLElement;
    expect(shell).toHaveAttribute("data-app", "receipt");
    const first = shell.firstElementChild as HTMLElement;
    expect(first.tagName).toBe("A");
    expect(first).toHaveAttribute("href", "#sayfa");
    expect(first).toHaveTextContent("Skip to content");
    const banner = screen.getByRole("banner");
    const nav = within(banner).getByRole("navigation", { name: "receipt sections" });
    const current = within(nav).getByRole("link", { name: "Fişler 3" });
    expect(current).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Harcama" })).not.toHaveAttribute("aria-current");
    expect(within(banner).getByRole("link", { name: "receipt home" })).toBeInTheDocument();
    expect(within(banner).getByRole("link", { name: "enesoglu" })).toBeInTheDocument();
  });

  it("opens the further sections from the More word", async () => {
    render(
      <AppShell
        app="receipt"
        sections={sections}
        more={[{ label: "Ayarlar", href: "/ayarlar" }]}
        moreLabel="Daha fazla"
      >
        <div>The page</div>
      </AppShell>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Daha fazla" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Ayarlar" })).toHaveAttribute("href", "/ayarlar");
  });

  it("holds a side list behind a line for a tool", () => {
    const { container } = render(
      <AppShell
        app="cv"
        layout="side"
        navigation={
          <NavList
            aria-label="cv yerleri"
            groups={[{ items: [{ label: "Kod", href: "/kod", current: true }] }]}
          />
        }
      >
        <div>The page</div>
      </AppShell>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-app", "cv");
    expect(screen.getByRole("navigation", { name: "cv yerleri" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kod" })).toHaveAttribute("aria-current", "page");
  });

  it("fills the screen by default and drops min-h-dvh when fill is false", () => {
    const { container, rerender } = render(
      <AppShell app="receipt" sections={sections}>
        <div>The page</div>
      </AppShell>,
    );
    expect(container.firstElementChild).toHaveClass("min-h-dvh");
    rerender(
      <AppShell app="receipt" sections={sections} fill={false}>
        <div>The page</div>
      </AppShell>,
    );
    expect(container.firstElementChild).not.toHaveClass("min-h-dvh");
  });

  it("opens the drawer of a phone with the sections as large words", async () => {
    render(
      <AppShell app="receipt" sections={sections} menuLabel="Menü">
        <div>The page</div>
      </AppShell>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Menü" }));
    const drawer = await screen.findByRole("dialog", { name: "receipt" });
    expect(within(drawer).getByRole("link", { name: "Fişler 3" })).toBeInTheDocument();
    expect(within(drawer).getByRole("link", { name: "Harcama" })).toBeInTheDocument();
  });

  it("holds the sections of the header in the drawer beside the side list", async () => {
    render(
      <AppShell
        app="cv"
        layout="side"
        sections={sections}
        more={[{ label: "Ayarlar", href: "/ayarlar" }]}
        navigation={<NavList aria-label="Yerler" groups={[{ items: [{ label: "Kod", href: "/kod" }] }]} />}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    const drawer = await screen.findByRole("dialog", { name: "cv" });
    for (const name of ["Fişler 3", "Harcama", "Ayarlar", "Kod"]) {
      expect(within(drawer).getByRole("link", { name })).toBeInTheDocument();
    }
  });

  it.each([
    ["a section", <AppShell key="top" app="receipt" sections={[{ label: "Harcama", render: <RouterLink href="/harcama" /> }]} />],
    [
      "a row of the navigation",
      <AppShell
        key="side"
        app="receipt"
        layout="side"
        navigation={
          <NavList
            aria-label="Yerler"
            groups={[{ items: [{ label: "Harcama", render: <RouterLink href="/harcama" /> }] }]}
          />
        }
      />,
    ],
  ])("closes the drawer when %s is pressed", async (_, shell) => {
    render(shell);
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    const drawer = await screen.findByRole("dialog", { name: "receipt" });
    await userEvent.click(within(drawer).getByText("receipt"));
    expect(drawer).toBeInTheDocument();
    await userEvent.click(within(drawer).getByRole("link", { name: "Harcama" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
