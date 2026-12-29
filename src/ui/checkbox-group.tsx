"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * Any number of choices out of a few, all of them in sight. `selectAll` adds a
 * first row, 700 and set apart by a 1 px line, that takes or drops all of them
 * and shows a dash when only some are taken.
 */

export interface CheckboxOption {
  /** Words beside the box. */
  label: ReactNode;
  /** The value this choice stands for. */
  value: string;
  /** Second line, quiet. */
  description?: ReactNode;
  /** Off: 40 % and no pointer. */
  disabled?: boolean;
}

export interface CheckboxGroupProps
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children" | "className">,
    FieldWords {
  /** The choices, one per row. */
  options: CheckboxOption[];
  /** Controlled list of the ticked values. */
  value?: string[];
  /** Ticked at the start. */
  defaultValue?: string[];
  /** Called with all ticked values, in the order of `options`. */
  onValueChange?: (value: string[]) => void;
  /** Words of a first row that ticks and unticks all the others. */
  selectAll?: ReactNode;
  /** Identifies the ticked values in a form. */
  name?: string;
  /** At least one has to be ticked before the form is sent. */
  required?: boolean;
  /** Turns the whole group off. */
  disabled?: boolean;
  className?: string;
}

function Box({ invalid, ...props }: ComponentProps<typeof BaseCheckbox.Root> & { invalid: boolean }) {
  return (
    <BaseCheckbox.Root
      {...props}
      className={cn(
        "group grid size-6 shrink-0 place-items-center rounded-mark border-2 bg-paper",
        invalid ? "border-error" : "border-edge",
        focusRing,
        "data-[checked]:border-transparent data-[checked]:bg-accent",
        "data-[indeterminate]:border-transparent data-[indeterminate]:bg-accent",
      )}
    >
      <BaseCheckbox.Indicator className="text-on-accent">
        <Icon name="check" size={16} strokeWidth={2.6} className="group-data-[indeterminate]:hidden" />
        <Icon name="minus" size={16} strokeWidth={2.6} className="hidden group-data-[indeterminate]:block" />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}

const rowClass = "flex min-h-11 cursor-pointer items-center gap-3 text-base select-none";
const words = (off?: boolean) => (off ? "pointer-events-none text-quiet" : "text-ink");

export function CheckboxGroup({
  options,
  label,
  hint,
  error,
  value,
  defaultValue = [],
  onValueChange,
  selectAll,
  name,
  required,
  requiredLabel,
  disabled,
  id,
  className,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  ...group
}: CheckboxGroupProps) {
  const [own, setOwn] = useState(defaultValue);
  const ticked = value ?? own;
  const invalid = Boolean(error);
  const firstEnabled = options.findIndex((option) => !option.disabled);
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
      {({ "aria-invalid": ariaInvalid, ...control }) => (
        <BaseCheckboxGroup
          {...group}
          {...control}
          aria-labelledby={labelledBy ?? control["aria-labelledby"]}
          value={ticked}
          onValueChange={(next) => {
            const sorted = options.map((option) => option.value).filter((one) => next.includes(one));
            setOwn(sorted);
            onValueChange?.(sorted);
          }}
          allValues={options.map((option) => option.value)}
          disabled={disabled}
          className="grid gap-1"
        >
          {selectAll && (
            <label className={cn(rowClass, "mb-1 border-b border-line pb-1 font-bold", words(disabled))}>
              <Box parent invalid={invalid} />
              {selectAll}
            </label>
          )}
          {options.map((option, index) => (
            <label key={option.value} className={cn(rowClass, option.description && "py-1.5", words(disabled || option.disabled))}>
              <Box
                name={name}
                value={option.value}
                disabled={option.disabled}
                // the browser knows no "at least one": the first enabled box asks for it until one is ticked
                required={required && index === firstEnabled && ticked.length === 0}
                aria-invalid={ariaInvalid}
                invalid={invalid}
              />
              <span className="min-w-0">
                {option.label}
                {option.description && <span className="block text-sm text-quiet">{option.description}</span>}
              </span>
            </label>
          ))}
        </BaseCheckboxGroup>
      )}
    </Field>
  );
}
