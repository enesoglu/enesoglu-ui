"use client";

import { useRender } from "@base-ui/react/use-render";
import { useState, type ReactElement, type ReactNode } from "react";
import { AppShape, type AppName } from "../brand/app-shape";
import { Icon } from "../brand/icon";
import { ThemeDot } from "../brand/theme-dot";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Dot } from "./dot";
import { Drawer } from "./drawer";
import { Menu } from "./menu";

/**
 * Everything around the page of one app. At the top, as receipt and rolla
 * hold their pages: the app mark, the sections as words 32 px apart (the
 * current one behind the dot, its count in the same words), a More word for
 * what lives in its menu, the theme dot and `enesoglu` at the far right; on
 * a phone the words move into a drawer behind the menu button. At the side,
 * for tools: the navigation in a 240 px list with a 1 px line before the
 * page. The page itself is `children` with its own `<main>`; the skip link
 * at the very front leads to it.
 */

export interface AppShellSection {
  /** The words of the section, sentence case. */
  label: ReactNode;
  /** Where it leads; leave out for the section the visitor is already in. */
  href?: string;
  /** The link of a router in place of `<a>`, such as `<Link to="/review" />`. */
  render?: ReactElement;
  /** The section the visitor is in: the dot before the words. */
  current?: boolean;
  /** A number after the words, in the same text: what waits there. */
  count?: number;
}

export interface AppShellProps {
  /** The app this shell holds: its mark, its colour, its name on the drawer. */
  app: AppName;
  /** `top` walks the sections in the header; `side` holds a list at the left. */
  layout?: "top" | "side";
  /** The sections of the app, drawn in the header, and in the drawer on a phone. */
  sections?: AppShellSection[];
  /** Sections that live in the menu behind the More word, and in the drawer on a phone. */
  more?: AppShellSection[];
  /** For `side`: the whole navigation, usually a `NavList`; it stands in the drawer when narrow, under the sections. */
  navigation?: ReactNode;
  /** The page itself, with its own `<main id>`; the skip link leads there. */
  children?: ReactNode;
  /** Where the app mark leads. */
  homeHref?: string;
  /** The id of the page's `<main>`; the skip link leads there. */
  mainId?: string;
  /** The words of the skip link. */
  skipLabel?: string;
  /** The name of the button that opens the drawer on a phone. */
  menuLabel?: string;
  /** The word that opens the menu of further sections. */
  moreLabel?: string;
  /** Fills at least the height of the screen; turn off when the shell sits inside a smaller box. */
  fill?: boolean;
  /** Classes for the whole shell. */
  className?: string;
}

/** One section as a word: quiet, or the current one in bold ink behind the dot. */
function SectionWord({ section, large = false }: { section: AppShellSection; large?: boolean }) {
  const link = section.href !== undefined || section.render !== undefined;
  return useRender({
    render: section.render,
    defaultTagName: link ? "a" : "span",
    props: {
      href: link ? section.href : undefined,
      "aria-current": section.current ? "page" : undefined,
      className: cn(
        large
          ? "flex min-h-14 items-center gap-3 text-2xl/8 break-words"
          : "inline-flex min-h-11 min-w-11 items-center gap-2 pt-0.5 text-lg/5",
        section.current
          ? "font-extrabold text-ink"
          : cn("font-medium text-quiet", link && "cursor-pointer hover:text-ink"),
        link && focusRing,
      ),
      children: (
        <>
          {section.current && <Dot />}
          {section.label}
          {section.count !== undefined && (
            <>
              {" "}
              {section.count}
            </>
          )}
        </>
      ),
    },
  });
}

export function AppShell({
  app,
  layout = "top",
  sections = [],
  more = [],
  navigation,
  children,
  homeHref = "/",
  mainId = "main",
  skipLabel = "Skip to content",
  menuLabel = "Menu",
  moreLabel = "More",
  fill = true,
  className,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const side = layout === "side" && navigation;
  const drawerContent = (
    <div className="flex flex-col">
      {sections.map((section, index) => (
        <SectionWord key={index} section={section} large />
      ))}
      {more.length > 0 && (
        <>
          <div className="my-4 h-px bg-line" />
          {more.map((section, index) => (
            <SectionWord key={index} section={section} large />
          ))}
        </>
      )}
      {side && sections.length + more.length > 0 && <div className="my-4 h-px bg-line" />}
      {side}
    </div>
  );
  return (
    <div data-app={app} className={cn("flex flex-col bg-paper text-ink", fill && "min-h-dvh", className)}>
      <a
        href={`#${mainId}`}
        className={cn(
          "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-popup",
          "focus:rounded-control focus:bg-paper focus:px-4 focus:py-3 focus:text-base focus:font-bold focus:text-ink",
          focusRing,
        )}
      >
        {skipLabel}
      </a>
      <header className="sticky top-0 z-sticky flex min-h-18 items-center gap-x-2 border-b border-line bg-paper px-4 md:min-h-24 md:flex-wrap md:gap-x-8 md:gap-y-3 md:px-10">
        <a
          href={homeHref}
          aria-label={`${app} home`}
          className={cn("inline-flex min-h-11 min-w-11 shrink-0 items-center rounded-control text-accent-text", focusRing)}
        >
          <AppShape app={app} height={34} />
        </a>
        {sections.length > 0 && (
          <nav aria-label={`${app} sections`} className="hidden flex-wrap items-center gap-x-8 md:flex">
            {sections.map((section, index) => (
              <SectionWord key={index} section={section} />
            ))}
            {more.length > 0 && (
              <Menu
                data-app={app}
                trigger={
                  <button
                    type="button"
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control pt-0.5 text-lg/5 font-medium text-quiet hover:text-ink",
                      focusRing,
                    )}
                  >
                    {moreLabel}
                    <Icon name="down" size={16} className="-me-1" />
                  </button>
                }
                items={more.map((section) => ({
                  label: (
                    <span className="flex items-center gap-2">
                      {section.current && <Dot />}
                      {section.label}
                      {section.count !== undefined && <span className="text-quiet">{section.count}</span>}
                    </span>
                  ),
                  textValue: typeof section.label === "string" ? section.label : undefined,
                  href: section.href,
                  render: section.render,
                }))}
              />
            )}
          </nav>
        )}
        <Drawer
          trigger={
            <Button kind="quiet" size="small" className="shrink-0 md:hidden">
              <Icon name="menu" size={20} />
              <span className="sr-only min-[400px]:not-sr-only">{menuLabel}</span>
            </Button>
          }
          title={app}
          side="start"
          data-app={app}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
        >
          {/* a router changes the page and keeps the shell, so a pressed link closes the drawer itself */}
          <div onClick={(event) => (event.target as Element).closest("a") && setDrawerOpen(false)}>{drawerContent}</div>
        </Drawer>
        <div className="ms-auto flex shrink-0 items-center gap-1 md:gap-3">
          <ThemeDot size={16} />
          <a
            href="https://enesoglu.com"
            className={cn(
              "inline-flex min-h-11 items-center text-xl/8 font-extrabold tracking-[-0.025em] text-ink",
              focusRing,
            )}
          >
            enesoglu
          </a>
        </div>
      </header>
      {layout === "side" ? (
        <div className="min-w-0 flex-1 md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
          <div
            className={cn(
              "hidden min-w-0 border-e border-line px-5 py-8 md:block",
              fill && "md:sticky md:top-24 md:h-[calc(100dvh-6rem)] md:overflow-y-auto",
            )}
          >
            {navigation}
          </div>
          <div className="min-w-0 flex-1 px-5 pt-8 pb-24 md:px-10 md:pt-14">{children}</div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-280 flex-1 px-5 pt-8 pb-24 md:px-10 lg:px-14 md:pt-14">{children}</div>
      )}
    </div>
  );
}
