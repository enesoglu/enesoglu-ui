"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { fieldShell, fieldShellInput } from "../lib/styles";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * A number with a minus and a plus at the end of the box. The figure is 700
 * and stands where the words of a text field stand. Held down, a button keeps
 * counting; at the lowest or highest value it turns off. The form gets the
 * plain number, however it is written on the screen.
 */

type RootProps = BaseNumberField.Root.Props;

export interface NumberFieldProps
  extends Omit<
      ComponentProps<"input">,
      "value" | "defaultValue" | "min" | "max" | "step" | "type" | "className" | "name" | "form" | "required" | "disabled" | "readOnly"
    >,
    Pick<RootProps, "name" | "form" | "required" | "disabled" | "readOnly">,
    FieldWords {
  /** Controlled number; `null` is an empty field. */
  value?: number | null;
  /** Starting number. */
  defaultValue?: number;
  /** Called while typing and stepping, with `null` when the field is emptied. */
  onValueChange?: (value: number | null) => void;
  /** Called once the number is settled: on blur, or when a button is let go. */
  onValueCommitted?: (value: number | null) => void;
  /** Lowest number. */
  min?: number;
  /** Highest number. */
  max?: number;
  /** One press of a button or an arrow key. `"any"` takes every fraction and steps by 1. */
  step?: number | "any";
  /** The step with Shift or Page Up and Page Down. */
  largeStep?: number;
  /** The step with Alt. */
  smallStep?: number;
  /** How the number is written: currency, unit, decimals. */
  format?: Intl.NumberFormatOptions;
  /** Language of the separators, such as `tr` for 1.234,5. Set it when the page is rendered on a server. */
  locale?: Intl.LocalesArgument;
  /** Inside the box after the number, such as a unit. */
  end?: ReactNode;
  /** `false` leaves the buttons out, for a price or a year that nobody counts up to. */
  buttons?: boolean;
  /** Name of the minus button. */
  decrementLabel?: string;
  /** Name of the plus button. */
  incrementLabel?: string;
  className?: string;
}

export function NumberField({
  label,
  hint,
  error,
  requiredLabel,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min,
  max,
  step,
  largeStep,
  smallStep,
  format,
  locale,
  end,
  buttons = true,
  decrementLabel = "Decrease",
  incrementLabel = "Increase",
  name,
  form,
  required,
  disabled,
  readOnly,
  id,
  className,
  "aria-describedby": describedBy,
  ...input
}: NumberFieldProps) {
  const button = cn(
    "grid h-target w-target shrink-0 cursor-pointer place-items-center rounded-item select-none",
    "transition-transform duration-press ease-brand motion-safe:active:scale-90",
    // a field that is off fades its icons itself
    disabled ? "pointer-events-none" : "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
  );
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={describedBy}
      className={className}
    >
      {({ id: inputId, ...control }) => (
        <BaseNumberField.Root
          id={inputId}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange && ((next) => onValueChange(next))}
          onValueCommitted={onValueCommitted && ((next) => onValueCommitted(next))}
          min={min}
          max={max}
          step={step}
          largeStep={largeStep}
          smallStep={smallStep}
          format={format}
          locale={locale}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className="min-w-0"
        >
          <div className={fieldShell}>
            <BaseNumberField.Input
              {...control}
              {...input}
              className={cn(fieldShellInput, "font-bold tabular-nums placeholder:font-normal")}
            />
            {end}
            {buttons && !readOnly && (
              <div className="-me-3 flex">
                <BaseNumberField.Decrement aria-label={decrementLabel} className={button}>
                  <Icon name="minus" size={20} />
                </BaseNumberField.Decrement>
                <BaseNumberField.Increment aria-label={incrementLabel} className={button}>
                  <Icon name="plus" size={20} />
                </BaseNumberField.Increment>
              </div>
            )}
          </div>
        </BaseNumberField.Root>
      )}
    </Field>
  );
}
