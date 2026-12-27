"use client";

import { useId, type ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * The words around a control: the label above it, the hint or the error
 * below. It hands the control its id and descriptions, so every field of the
 * library is named and explained in the same way.
 */

/** What every labelled component takes. */
export interface FieldWords {
  /** Label above the control, 14 px medium. */
  label?: ReactNode;
  /** Helper words below the control, 14 px quiet. */
  hint?: ReactNode;
  /** Error words in place of the hint; also turns the border to the error colour. */
  error?: ReactNode;
  /** The word beside the label of a required control, for a page in another language. */
  requiredLabel?: string;
}

/** Spread this on the control. */
export interface FieldControl {
  id: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "data-invalid"?: "";
}

export interface FieldProps extends FieldWords {
  /** Writes "Required" beside the label. Set `required` on the control as well. */
  required?: boolean;
  /** The control is a group, such as radios, that a `<label>` cannot name. */
  group?: boolean;
  /** Id of the control; one is made without it. */
  id?: string;
  /** Ids of other words that describe the control. */
  "aria-describedby"?: string;
  className?: string;
  /** Draws the control with the props it is given. */
  children: (control: FieldControl) => ReactNode;
}

export function Field({
  label,
  hint,
  error,
  required,
  requiredLabel = "Required",
  group = false,
  id,
  "aria-describedby": describedBy,
  className,
  children,
}: FieldProps) {
  const fallbackId = useId();
  const controlId = id ?? fallbackId;
  const labelId = useId();
  const wordsId = useId();
  const invalid = Boolean(error);
  const words = invalid ? error : hint;
  const labelClass = "text-sm font-medium text-ink";
  return (
    <div className={cn("grid w-full min-w-0", className)}>
      {label && (
        <div className="mb-2 flex items-baseline justify-between gap-3">
          {group ? (
            <span id={labelId} className={labelClass}>
              {label}
            </span>
          ) : (
            <label id={labelId} htmlFor={controlId} className={labelClass}>
              {label}
            </label>
          )}
          {required && (
            <span aria-hidden="true" className="text-sm text-quiet">
              {requiredLabel}
            </span>
          )}
        </div>
      )}
      {children({
        id: controlId,
        "aria-labelledby": group && label ? labelId : undefined,
        "aria-describedby": cn(describedBy, words && wordsId) || undefined,
        "aria-invalid": invalid || undefined,
        "data-invalid": invalid ? "" : undefined,
      })}
      {words && (
        <p id={wordsId} className={cn("mt-1 text-sm", invalid ? "text-error" : "text-quiet")}>
          {words}
        </p>
      )}
    </div>
  );
}
