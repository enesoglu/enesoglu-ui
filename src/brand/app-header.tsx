import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { AppShape, type AppName } from "./app-shape";
import { ThemeDot } from "./theme-dot";

/**
 * The app header: app shape at left, sections beside it, theme dot and
 * `enesoglu` at right, linking home. The most important thing on the screen
 * stays below the header; the header itself carries no colour of its own.
 * System-owned: apps never edit this file.
 */

export interface AppHeaderSection {
  /** Section name, sentence case. */
  label: string;
  /** Where the section leads; omit for the current section. */
  href?: string;
  /** The section the visitor is in now. */
  current?: boolean;
}

export interface AppHeaderProps {
  /** Which app this header belongs to. */
  app: AppName;
  /** Sections beside the shape; the current one has a dot in the app colour. */
  sections?: AppHeaderSection[];
  /** Where the app shape leads. Defaults to `/`. */
  homeHref?: string;
  /** Extra content at the right, before the theme dot. */
  children?: ReactNode;
}

export function AppHeader({ app, sections = [], homeHref = "/", children }: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-center gap-x-8 gap-y-4 px-5 pt-6 pb-8 md:px-16 md:pt-[35px]">
      <a
        href={homeHref}
        aria-label={`${app} home`}
        className="inline-flex min-h-11 min-w-11 items-center rounded-control text-accent-text outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <AppShape app={app} height={34} />
      </a>
      <nav aria-label={`${app} sections`} className="flex flex-wrap items-center gap-x-8">
        {sections.map((section) =>
          section.current || section.href === undefined ? (
            <span
              key={section.label}
              aria-current={section.current ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 pt-0.5 text-lg/5",
                section.current ? "font-extrabold text-ink" : "font-medium text-quiet",
              )}
            >
              {section.current && (
                <span aria-hidden="true" className="size-[9px] rounded-full bg-accent-text" />
              )}
              {section.label}
            </span>
          ) : (
            <a
              key={section.label}
              href={section.href}
              className="inline-flex min-h-11 min-w-11 items-center rounded-control pt-0.5 text-lg/5 font-medium text-quiet outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {section.label}
            </a>
          ),
        )}
      </nav>
      <div className="ms-auto flex items-center gap-3">
        {children}
        <ThemeDot size={16} />
        <a
          href="https://enesoglu.com"
          className="inline-flex min-h-11 items-center text-xl/8 font-extrabold tracking-[-0.025em] text-ink outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          enesoglu
        </a>
      </div>
    </header>
  );
}
