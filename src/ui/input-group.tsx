"use client";

import { useId, type ReactNode } from "react";
import { fieldShell, fieldShellInput } from "../lib/styles";
import { cn } from "../lib/utils";
import { Field } from "./field";
import type { TextFieldProps } from "./text-field";

/**
 * A field where only a part of the words can change: the fixed part stands in
 * `quiet` right before or after what is typed, as in an enesoglu address. A
 * button at the end does something with the value. The fixed words are read to
 * screen readers with the field, and they are not part of its value.
 */

export interface InputGroupProps extends Omit<TextFieldProps, "start" | "end" | "prefix"> {
  /** Fixed words before what is typed, such as `https://`. */
  prefix?: ReactNode;
  /** Fixed words after what is typed, such as `.enesoglu.com`. A space at their start is kept. */
  suffix?: ReactNode;
  /** A small button at the end of the box, such as copy. */
  action?: ReactNode;
}

export function InputGroup({
  label,
  hint,
  error,
  required,
  requiredLabel,
  prefix,
  suffix,
  action,
  id,
  className,
  "aria-describedby": describedBy,
  ...input
}: InputGroupProps) {
  const prefixId = useId();
  const suffixId = useId();
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={cn(prefix && prefixId, suffix && suffixId, describedBy) || undefined}
      className={className}
    >
      {(control) => (
        <div
          role="group"
          aria-disabled={input.disabled || undefined}
          className={cn(fieldShell, "gap-0!", !input.disabled && "cursor-text")}
          onMouseDown={(event) => {
            // the fixed words and the empty rest of the box belong to the field
            const target = event.target as HTMLElement;
            if (target.closest("input, button, a")) return;
            event.preventDefault();
            event.currentTarget.querySelector("input")?.focus();
          }}
        >
          {prefix && (
            <span id={prefixId} className="max-w-1/2 shrink-0 truncate whitespace-pre text-quiet">
              {prefix}
            </span>
          )}
          <input
            {...control}
            required={required}
            {...input}
            // as wide as its words where the browser can do that, so the suffix follows them
            className={cn(fieldShellInput, suffix && "supports-[field-sizing:content]:flex-initial field-sizing-content")}
          />
          {suffix && (
            <span id={suffixId} className="min-w-8 truncate whitespace-pre text-quiet">
              {suffix}
            </span>
          )}
          {action && <span className="-me-3 ms-auto flex shrink-0 ps-1">{action}</span>}
        </div>
      )}
    </Field>
  );
}
