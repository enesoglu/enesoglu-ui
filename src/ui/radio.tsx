"use client";

import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ComponentProps, ReactNode } from "react";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Field, type FieldWords } from "./field";

/**
 * A 24 px circle on a 2 px ring; picked, the ring and the 12 px dot take the
 * app colour. One radio group per setting; the whole row is the hit area.
 * Without a visible `label` it needs `aria-label`.
 */

export interface RadioOption {
  /** Words beside the circle. */
  label: ReactNode;
  /** The value this choice stands for. */
  value: string;
  /** Off the page: 40 % and no pointer. */
  disabled?: boolean;
}

export interface RadioProps
  extends Omit<
      ComponentProps<typeof RadioGroup<string>>,
      "children" | "className" | "render" | "onValueChange"
    >,
    FieldWords {
  /** The choices, one per row. */
  options: RadioOption[];
  /** Called with the picked value. */
  onValueChange?: (value: string) => void;
  className?: string;
}

export function Radio({
  options,
  label,
  hint,
  error,
  id,
  required,
  requiredLabel,
  className,
  disabled,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  ...group
}: RadioProps) {
  return (
    <Field
      group
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={describedBy}
      className={className}
    >
      {(control) => (
        <RadioGroup
          {...group}
          {...control}
          aria-labelledby={labelledBy ?? control["aria-labelledby"]}
          required={required}
          disabled={disabled}
          className="grid gap-3"
        >
          {options.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3",
                disabled || option.disabled ? "pointer-events-none text-quiet" : "text-ink",
              )}
            >
              <BaseRadio.Root
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full border-2 bg-paper",
                  error ? "border-error" : "border-edge",
                  focusRing,
                  "data-[disabled]:opacity-40",
                  "data-[checked]:border-accent-text",
                )}
              >
                <BaseRadio.Indicator className="grid">
                  <Dot size={12} />
                </BaseRadio.Indicator>
              </BaseRadio.Root>
              <span className="select-none text-base">{option.label}</span>
            </label>
          ))}
        </RadioGroup>
      )}
    </Field>
  );
}
