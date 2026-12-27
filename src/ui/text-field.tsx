"use client";

import type { ComponentProps, ReactNode } from "react";
import { fieldBox, fieldShell, fieldShellInput } from "../lib/styles";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * A field with a label above and a hint below. The box is 52 px high (60 px
 * on phones), radius 14 px, paper on a 2 px `edge` border; the text cursor is
 * the one coloured thing, in the app colour. On focus the border becomes 3 px
 * `ink`; on error, 3 px `error`. A closed setting shows its current value.
 */

export interface TextFieldProps extends Omit<ComponentProps<"input">, "className">, FieldWords {
  /** Inside the box before the words, such as an icon. */
  start?: ReactNode;
  /** Inside the box after the words, such as a unit or a small icon button. */
  end?: ReactNode;
  className?: string;
}

export function TextField({
  label,
  hint,
  error,
  start,
  end,
  className,
  id,
  required,
  requiredLabel,
  "aria-describedby": describedBy,
  ...rest
}: TextFieldProps) {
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
      {(control) =>
        start || end ? (
          <div className={fieldShell}>
            {start}
            <input {...control} required={required} className={fieldShellInput} {...rest} />
            {end}
          </div>
        ) : (
          <input
            {...control}
            required={required}
            className={cn(fieldBox, "h-control w-full min-w-0")}
            {...rest}
          />
        )
      }
    </Field>
  );
}
