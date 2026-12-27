"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * A 24 px box, radius 7 px, paper on a 2 px `edge` border; checked it is the
 * app colour with a white check. The label is 16 px, the whole row is the hit
 * area and never under 44 px. Without a visible label it needs `aria-label`.
 */

type RootProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, "children" | "className" | "render" | "indeterminate">;

export type CheckboxProps = RootProps & {
  /** Error words under the row; also turns the border to the error colour. */
  error?: ReactNode;
  className?: string;
} & (
    | {
        /** Words beside the box; the row is one hit area. */
        label: Exclude<ReactNode, boolean | null | undefined>;
      }
    | {
        label?: undefined;
        /** Name for screen readers when there is no visible label. */
        "aria-label": string;
      }
  );

export function Checkbox({ label, error, id, disabled, className, "aria-describedby": describedBy, ...rest }: CheckboxProps) {
  const wordsId = useId();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn(
          "flex min-h-11 min-w-11 cursor-pointer items-center gap-3",
          disabled && "pointer-events-none",
        )}
      >
        <BaseCheckbox.Root
          {...rest}
          id={id}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(describedBy, error && wordsId) || undefined}
          className={cn(
            "grid size-6 shrink-0 place-items-center rounded-mark border-2 border-edge bg-paper",
            focusRing,
            "data-[disabled]:opacity-40",
            "aria-invalid:border-error",
            "data-[checked]:border-transparent data-[checked]:bg-accent",
          )}
        >
          <BaseCheckbox.Indicator>
            <Icon name="check" size={16} strokeWidth={2.6} className="text-on-accent" />
          </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
        {label && <span className={cn("select-none text-base", disabled ? "text-quiet" : "text-ink")}>{label}</span>}
      </label>
      {error && (
        <p id={wordsId} className="mt-1 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
