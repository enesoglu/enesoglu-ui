import type { ComponentProps, ReactNode } from "react";
import { rows } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * Facts about one thing: the quiet name of each and what it is. In rows the
 * values share one edge beside the names, in a narrow place they stand at the
 * end; `stacked` puts each value under its name, for long ones.
 */

export interface DescriptionItem {
  /** Name of the fact. */
  term: ReactNode;
  /** The fact. Left out, `null` or empty, it counts as missing. */
  value?: ReactNode;
  /** Tells items with the same name apart. */
  key?: string;
}

export interface DescriptionListProps extends Omit<ComponentProps<"dl">, "children"> {
  /** The facts, in order. */
  items: DescriptionItem[];
  /** Name and value side by side, or the value under the name. */
  layout?: "rows" | "stacked";
  /** Written where a value is missing. */
  missing?: ReactNode;
}

export function DescriptionList({ items, layout = "rows", missing = "Not known", className, ...rest }: DescriptionListProps) {
  const stacked = layout === "stacked";
  return (
    <dl className={cn("@container", stacked ? "grid gap-6" : rows, className)} {...rest}>
      {items.map(({ term, value, key }, index) => {
        const none = value === undefined || value === null || value === "" || value === false;
        return (
          <div
            key={key ?? index}
            className={cn(!stacked && "flex min-h-row items-baseline justify-between gap-6 py-4 @lg:justify-start")}
          >
            <dt className={cn("text-base/6 text-quiet", !stacked && "max-w-1/2 shrink-0 @lg:w-52")}>{term}</dt>
            <dd
              className={cn(
                "min-w-0 text-base/6 [overflow-wrap:anywhere]",
                stacked ? "mt-0.5 max-w-[65ch]" : "text-end @lg:text-start",
                none ? "text-quiet" : "font-medium text-ink",
              )}
            >
              {none ? missing : value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
