"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * A value on a line: the dot is the thumb, 24 px in the app colour, and grows
 * while it is held. The line is `ink` up to the value and `edge` after it. The
 * value stands at the right of the label in 700. A list of two numbers makes
 * two dots, for a range.
 */

export type SliderValue = number | [number, number];
type Widened<Value> = Value extends number ? number : Value;

export interface SliderProps<Value extends SliderValue = number>
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children" | "className">,
    Omit<FieldWords, "requiredLabel"> {
  /** Controlled number, or `[from, to]`. */
  value?: Value;
  /** Starting number, or `[from, to]`. */
  defaultValue?: Value;
  /** Called while the dot moves. */
  onValueChange?: (value: Widened<Value>) => void;
  /** Called when the dot is let go, or after a key: the moment to save or fetch. */
  onValueCommitted?: (value: Widened<Value>) => void;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Distance between two values. */
  step?: number;
  /** The step with Shift or Page Up and Page Down. */
  largeStep?: number;
  /** Least distance between the two dots, in steps. */
  minStepsBetweenValues?: number;
  /** How the value is written: currency, unit, decimals. */
  format?: Intl.NumberFormatOptions;
  /** Language of the written value. Set it when the page is rendered on a server. */
  locale?: Intl.LocalesArgument;
  /** Writes the value in its own way, from the formatted numbers. */
  valueText?: (formatted: string[]) => ReactNode;
  /** Names of the two dots of a range. */
  thumbLabels?: [string, string];
  /** Identifies the value in a form; a range sends two. */
  name?: string;
  /** Id of the form, when the slider stands outside it. */
  form?: string;
  /** Turns the slider off. */
  disabled?: boolean;
  className?: string;
}

export function Slider<Value extends SliderValue = number>({
  label,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step,
  largeStep,
  minStepsBetweenValues,
  format,
  locale,
  valueText = (formatted) => formatted.join(" – "),
  thumbLabels = ["From", "To"],
  name,
  form,
  disabled,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  ...group
}: SliderProps<Value>) {
  const range = Array.isArray(value ?? defaultValue);
  return (
    <Field group label={label} hint={hint} error={error} id={id} aria-describedby={describedBy} className={cn("relative", className)}>
      {(control) => {
        const thumbName = labelledBy ?? control["aria-labelledby"];
        return (
          <BaseSlider.Root
            {...group}
            id={control.id}
            aria-label={ariaLabel}
            aria-labelledby={thumbName}
            value={value as number | number[] | undefined}
            defaultValue={(defaultValue ?? (value === undefined ? min : undefined)) as number | number[] | undefined}
            onValueChange={onValueChange && ((next) => onValueChange(next as Widened<Value>))}
            onValueCommitted={onValueCommitted && ((next) => onValueCommitted(next as Widened<Value>))}
            min={min}
            max={max}
            step={step}
            largeStep={largeStep}
            minStepsBetweenValues={minStepsBetweenValues}
            format={format}
            locale={locale}
            name={name}
            form={form}
            disabled={disabled}
            className={cn("flex items-center gap-4", disabled && "cursor-not-allowed")}
          >
            {/* as far in as half a dot, so the dot ends where the words end */}
            <BaseSlider.Control
              className={cn("mx-3 flex h-target min-w-0 flex-1 touch-none items-center select-none", disabled ? "pointer-events-none opacity-40" : "cursor-pointer")}
            >
              <BaseSlider.Track className={cn("h-1 w-full before:absolute before:-inset-x-3 before:inset-y-0 before:rounded-full", error ? "before:bg-error" : "before:bg-edge")}>
                {/* the first half dot of the line belongs to the value too */}
                <BaseSlider.Indicator
                  className={cn("bg-ink", !range && "before:absolute before:inset-y-0 before:-start-3 before:w-3 before:rounded-s-full before:bg-ink")}
                />
                {(range ? [0, 1] : [0]).map((index) => (
                  <BaseSlider.Thumb
                    key={index}
                    index={index}
                    aria-label={range ? thumbLabels[index] : ariaLabel}
                    aria-labelledby={range || ariaLabel ? undefined : thumbName}
                    aria-describedby={control["aria-describedby"]}
                    className="group grid size-target place-items-center outline-none"
                  >
                    <span
                      className={cn(
                        "size-6 rounded-full bg-accent-text ring-2 ring-paper",
                        "transition-transform duration-press ease-brand motion-safe:group-data-[dragging]:scale-125 motion-reduce:transition-none",
                        "group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-ink",
                      )}
                    />
                  </BaseSlider.Thumb>
                ))}
              </BaseSlider.Track>
            </BaseSlider.Control>
            <BaseSlider.Value
              className={cn("font-bold tabular-nums", disabled ? "text-quiet" : "text-ink", label ? "absolute end-0 top-0 text-sm" : "min-w-10 shrink-0 text-end text-base")}
            >
              {(formatted) => valueText([...formatted])}
            </BaseSlider.Value>
          </BaseSlider.Root>
        );
      }}
    </Field>
  );
}
