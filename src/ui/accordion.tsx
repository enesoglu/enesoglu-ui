"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * Rows that open in place, with the look of a setting row: the name at the
 * left in 700, a quiet line under it, and a plus at the end that turns into
 * a minus. The rows stand between 1 px lines. One row or several can be open;
 * `Disclosure` is a single one.
 */

export interface AccordionItemData {
  /** Heading words, 700. */
  label: ReactNode;
  /** A quiet line under the heading. */
  description?: ReactNode;
  /** What the row shows while open. */
  content: ReactNode;
  /** Dims the row and keeps it closed. */
  disabled?: boolean;
}

export interface AccordionProps {
  /** The rows, from top to bottom. */
  items: AccordionItemData[];
  /** Several rows open at once. */
  multiple?: boolean;
  /** Rows open at the start: one position, or several with `multiple`. */
  defaultValue?: number | number[];
  /** Rows open, held by the app: one position or several. */
  value?: number | number[];
  /** Called with the positions of the rows that are open. */
  onValueChange?: (value: number[]) => void;
  /** The browser's find-in-page reaches words inside closed rows and opens the row that has them. */
  findInPage?: boolean;
  /** Classes for the outer element. */
  className?: string;
}

/** The words of a row: the name in 700 and a quiet line under it. */
function RowWords({ label, description }: { label: ReactNode; description?: ReactNode }) {
  return (
    <span className="min-w-0 @lg:w-[min(20rem,45%)] @lg:shrink-0">
      <span className="block text-lg/6 font-bold break-words">{label}</span>
      {description && (
        <span className="mt-0.5 block text-[15px]/5 font-normal break-words text-quiet">{description}</span>
      )}
    </span>
  );
}

/** The plus that turns into a minus. */
function RowMark() {
  return (
    <>
      <Icon name="plus" size={20} className="group-data-[panel-open]:hidden" />
      <Icon name="minus" size={20} className="hidden group-data-[panel-open]:block" />
    </>
  );
}

/** Clipped only while it moves, so that focus rings and lists inside stay whole. */
const panelClip =
  "transition-[height] duration-row ease-brand motion-reduce:transition-none " +
  "data-[starting-style]:h-0 data-[starting-style]:overflow-hidden data-[ending-style]:h-0 data-[ending-style]:overflow-hidden";
const accordionPanel = cn("h-(--accordion-panel-height)", panelClip);
const collapsiblePanel = cn("h-(--collapsible-panel-height)", panelClip);

const rowClass = cn(
  "group flex min-h-17 w-full cursor-pointer items-center gap-4 py-3 text-start text-ink",
  "rounded-control data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
  focusRing,
);

export function Accordion({
  items,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  findInPage = false,
  className,
}: AccordionProps) {
  const open = (given?: number | number[]) =>
    given === undefined ? undefined : Array.isArray(given) ? given : [given];
  return (
    <BaseAccordion.Root
      multiple={multiple}
      value={open(value)}
      defaultValue={open(defaultValue)}
      onValueChange={onValueChange && ((next: number[]) => onValueChange(next))}
      hiddenUntilFound={findInPage}
      className={className}
    >
      <div className="divide-y divide-line border-y border-line">
        {items.map((item, index) => (
          <BaseAccordion.Item key={index} value={index} disabled={item.disabled}>
            <BaseAccordion.Header>
              <BaseAccordion.Trigger className={rowClass}>
                <RowWords label={item.label} description={item.description} />
                <RowMark />
              </BaseAccordion.Trigger>
            </BaseAccordion.Header>
            <BaseAccordion.Panel className={accordionPanel}>
              <div className="pt-1 pb-6">{item.content}</div>
            </BaseAccordion.Panel>
          </BaseAccordion.Item>
        ))}
      </div>
    </BaseAccordion.Root>
  );
}

export interface DisclosureProps {
  /** Heading words, 700. */
  label: ReactNode;
  /** A quiet line under the heading. */
  description?: ReactNode;
  /** What it shows while open. */
  children?: ReactNode;
  /** Open or closed, held by the app. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Dims the row and keeps it closed. */
  disabled?: boolean;
  /** Classes for the outer element. */
  className?: string;
}

/** One row that opens in place, with the look of a row of the accordion. */
export function Disclosure({
  label,
  description,
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  className,
}: DisclosureProps) {
  return (
    <Collapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      disabled={disabled}
      className={cn("border-y border-line", className)}
    >
      <h3>
        <Collapsible.Trigger className={rowClass}>
          <RowWords label={label} description={description} />
          <RowMark />
        </Collapsible.Trigger>
      </h3>
      <Collapsible.Panel className={collapsiblePanel}>
        <div className="pt-1 pb-6">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
