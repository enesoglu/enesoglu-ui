"use client";

import { useRender } from "@base-ui/react/use-render";
import { useId, type ComponentProps, type MouseEventHandler, type ReactElement, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { rows } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * Things of one kind as rows with 1 px lines, never as cards. A row that goes
 * somewhere or does something is pressable in its whole width: the title is
 * the link or button and its hit area covers the row. `actions` stay on top
 * of it and are pressed by themselves.
 *
 * A row follows the width of the list, not of the screen: in a narrow list
 * `meta` moves under the title.
 */

export type ListProps = ComponentProps<"ul">;

export function List({ className, ...rest }: ListProps) {
  // Safari drops the list role from lists without markers
  return <ul role="list" className={cn(rows, className)} {...rest} />;
}

export interface ListRowProps extends Omit<ComponentProps<"li">, "title" | "onClick" | "children"> {
  /** What the row is, 700. It names the link or button. */
  title: ReactNode;
  /** One quiet line under the title. */
  description?: ReactNode;
  /** A state or a second fact, in the middle of a wide row and under the title of a narrow one. */
  meta?: ReactNode;
  /** Before the title: a picture, an icon, an avatar. */
  leading?: ReactNode;
  /** At the end, 700: the amount or the value. */
  trailing?: ReactNode;
  /** Controls of the row, at least 44 px each. They replace the arrow. */
  actions?: ReactNode;
  /** Where the row goes. */
  href?: string;
  /** What the row does. Without `href` the title becomes a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** The link of a router instead of `href`: `render={<Link to="/receipts/7" />}`. */
  render?: ReactElement;
  /** This row is the one shown beside the list; the dot marks it. */
  current?: boolean;
  /** Stops the row from being pressed. The description stays readable: it can say why. */
  disabled?: boolean;
}

export function ListRow({
  title,
  description,
  meta,
  leading,
  trailing,
  actions,
  href,
  onClick,
  render,
  current = false,
  disabled = false,
  className,
  ...rest
}: ListRowProps) {
  const describedBy = useId();
  const link = href !== undefined || render !== undefined;
  const pressable = link || onClick !== undefined;
  const heading = useRender({
    defaultTagName: link ? "a" : pressable ? "button" : "span",
    render,
    props: {
      ...(link
        ? { href: disabled ? undefined : href, "aria-disabled": disabled || undefined, role: disabled ? "link" : undefined }
        : pressable && { type: "button", disabled }),
      onClick: disabled ? undefined : onClick,
      "aria-current": current || undefined,
      "aria-describedby": pressable && description ? describedBy : undefined,
      className: cn(
        "text-start text-[17px]/6 font-bold break-words @lg:text-lg/6",
        disabled && "opacity-40",
        pressable && [
          // 44 px by itself without moving the words, and its hit area is the whole row
          "-my-2.5 inline-block min-h-target min-w-target py-2.5",
          "cursor-pointer outline-none after:absolute after:inset-0 after:rounded-control",
          "focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink",
        ],
      ),
      children: title,
    },
  });
  return (
    <li
      className={cn("group/row @container relative", disabled && "pointer-events-none", className)}
      {...rest}
    >
      <div className={cn("flex items-center gap-4 py-3", description || leading ? "min-h-19 @lg:min-h-row-tall" : "min-h-row")}>
        {leading && <div className={cn("shrink-0", disabled && "opacity-40")}>{leading}</div>}
        <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-1 @xl:flex-row @xl:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              {current && <Dot className="-translate-y-px" />}
              <div className="min-w-0">{heading}</div>
            </div>
            {description && (
              <p id={describedBy} className="mt-0.5 text-[15px]/5 break-words text-quiet">
                {description}
              </p>
            )}
          </div>
          {meta && <div className="min-w-0 text-[15px]/5 @xl:w-2/5 @xl:text-base">{meta}</div>}
        </div>
        {trailing && <div className={cn("shrink-0 text-end text-base font-bold @lg:text-lg", disabled && "text-quiet")}>{trailing}</div>}
        {actions ? (
          <div className="relative z-1 -me-2 flex shrink-0 items-center">{actions}</div>
        ) : (
          pressable && (
            <Icon
              name="right"
              size={18}
              className={cn(
                disabled && "opacity-40",
                "text-quiet transition-transform duration-press ease-brand rtl:-scale-x-100",
                "group-hover/row:text-ink motion-safe:group-hover/row:translate-x-1 motion-safe:rtl:group-hover/row:-translate-x-1",
              )}
            />
          )
        )}
      </div>
    </li>
  );
}
