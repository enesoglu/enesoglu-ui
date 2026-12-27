import type { ComponentProps, ReactNode, Ref } from "react";
import { cn } from "../lib/utils";

/**
 * What a list or a page shows when there is nothing in it. It stands where
 * the rows would stand, between the same 1 px lines and from the same left
 * edge: a headline that says what is missing, a sentence that says why, and
 * the one thing to do about it.
 */

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** What is not here, in a few words. */
  title: ReactNode;
  /** Why, or what will show up here. */
  description?: ReactNode;
  /** The one thing to do, usually a primary button. */
  action?: ReactNode;
  /** Another way out, as a secondary or quiet button. */
  secondaryAction?: ReactNode;
  /** What stands above the title: the app shape, an icon or an address. */
  mark?: ReactNode;
  /** `page` has a larger title and no lines, for a page with nothing else on it. */
  size?: "section" | "page";
  /** Level of the title. Defaults to 1 for a page and 2 for a section. */
  level?: 1 | 2 | 3 | 4;
  /** Reads the words when the state appears: `status` after a search, `alert` for a failure. */
  announce?: "status" | "alert";
  /** Ref of the title, which can then be focused from code. */
  titleRef?: Ref<HTMLHeadingElement>;
}

export function EmptyState({
  title,
  description,
  action,
  secondaryAction,
  mark,
  size = "section",
  level,
  announce,
  titleRef,
  className,
  ...rest
}: EmptyStateProps) {
  const page = size === "page";
  const Title = `h${level ?? (page ? 1 : 2)}` as const;
  return (
    <div className={cn(page ? "py-12" : "border-y border-line py-10", className)} {...rest}>
      {mark && <div className={cn("text-ink", page ? "mb-8" : "mb-6")}>{mark}</div>}
      <div role={announce}>
        <Title
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          className={cn(
            "font-extrabold tracking-[-0.03em] text-balance wrap-anywhere text-ink outline-none",
            page ? "text-[clamp(2.5rem,8vw,4.5rem)]/[1.05]" : "text-[28px]/[1.15]",
          )}
        >
          {title}
        </Title>
        {description && (
          <div className={cn("max-w-[52ch] text-quiet", page ? "mt-5 text-lg/7" : "mt-3 text-base/6")}>
            {description}
          </div>
        )}
      </div>
      {(action || secondaryAction) && (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
