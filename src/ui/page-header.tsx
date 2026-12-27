"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Heading } from "./heading";

/**
 * The head of a page: the title as the largest thing on the screen, one
 * quiet line under it, the actions at the right (below the title on a
 * phone) and a quiet back link with a chevron above.
 */

export interface PageHeaderBack {
  /** The words of the back link, saying where it leads. */
  label: string;
  /** Where it goes. */
  href?: string;
  /** The link of a router in place of `<a>`, such as `<Link to="/settings" />`. */
  render?: ReactElement;
}

export interface PageHeaderProps {
  /** The name of the page, as one heading of the outline. */
  title: ReactNode;
  /** One quiet line under the title. */
  description?: ReactNode;
  /** The quiet back link with a chevron, above the title. */
  back?: PageHeaderBack;
  /** Buttons and links at the right. */
  actions?: ReactNode;
  /** Place in the outline of the page. Defaults to 1. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Classes for the outer element. */
  className?: string;
}

function BackLink({ label, href, render }: PageHeaderBack) {
  return useRender({
    render,
    defaultTagName: "a",
    props: {
      href,
      className: cn(
        "inline-flex min-h-target min-w-target items-center gap-2 rounded-control pt-0.5 text-base font-medium text-quiet hover:text-ink",
        focusRing,
      ),
      children: (
        <>
          <Icon name="left" size={16} className="rtl:-scale-x-100" />
          {label}
        </>
      ),
    },
  });
}

export function PageHeader({
  title,
  description,
  back,
  actions,
  level = 1,
  className,
}: PageHeaderProps) {
  return (
    <header className={className}>
      {back && (
        <div className="mb-5">
          <BackLink {...back} />
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="min-w-0 max-w-[65ch] flex-1">
          <Heading level={level} size="title">
            {title}
          </Heading>
          {description && <p className="mt-4 text-lg/7 text-quiet">{description}</p>}
        </div>
        {actions && <div className="flex max-w-full flex-wrap items-center gap-3 max-sm:w-full">{actions}</div>}
      </div>
    </header>
  );
}
