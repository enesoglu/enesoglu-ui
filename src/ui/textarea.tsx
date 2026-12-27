"use client";

import type { ComponentProps } from "react";
import { fieldBox } from "../lib/styles";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * A multiline field with the same box as the text field: paper on a 2 px
 * `edge` border, radius 14 px, 3 px `ink` on focus and 3 px `error` on error.
 */

export interface TextareaProps extends ComponentProps<"textarea">, FieldWords {}

export function Textarea({
  label,
  hint,
  error,
  className,
  id,
  required,
  requiredLabel,
  "aria-describedby": describedBy,
  ...rest
}: TextareaProps) {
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
      {(control) => (
        <textarea
          {...control}
          required={required}
          rows={3}
          className={cn(fieldBox, "min-h-30 w-full min-w-0 py-4")}
          {...rest}
        />
      )}
    </Field>
  );
}
