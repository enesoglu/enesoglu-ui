"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { useId, type ComponentProps, type ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * The switch is a plain dot: a 56 × 32 pill, the dot 24 px. On, the pill is
 * the app colour with a white dot at the right; off, paper on a 2 px `edge`
 * border with a smaller `edge` dot at the left. The dot takes 220 ms to cross.
 */

export interface SwitchProps
  extends Omit<ComponentProps<typeof BaseSwitch.Root>, "children" | "className" | "render"> {
  /** Words beside the pill; the whole row is the hit area. */
  label?: ReactNode;
  /** Error words under the row; also turns the border to the error colour. */
  error?: ReactNode;
  className?: string;
}

export function Switch({ label, error, id, disabled, className, "aria-describedby": describedBy, ...rest }: SwitchProps) {
  const wordsId = useId();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn(
          "flex min-h-11 cursor-pointer items-center gap-3",
          disabled && "pointer-events-none",
        )}
      >
        <BaseSwitch.Root
          {...rest}
          id={id}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(describedBy, error && wordsId) || undefined}
          className={cn(
            "inline-flex w-14 shrink-0 items-center rounded-full border-2 bg-paper",
            focusRing,
            "data-[disabled]:opacity-40",
            "border-edge aria-invalid:border-error data-[checked]:border-transparent data-[checked]:bg-accent",
            "transition-[background-color,border-color] duration-dot ease-brand motion-reduce:transition-none",
          )}
        >
          <BaseSwitch.Thumb
            className={cn(
              "m-0.5 size-6 scale-[0.6667] rounded-full bg-edge transition-transform duration-dot ease-brand motion-reduce:transition-none",
              "data-[checked]:translate-x-6 data-[checked]:scale-100 data-[checked]:bg-on-accent",
            )}
          />
        </BaseSwitch.Root>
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
