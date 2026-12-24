import { Field } from "@base-ui/react/field";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * A field with a label above and a hint below. The box is 52 px high (60 px
 * on phones), radius 14 px, paper on a 2 px `edge` border; the text cursor is
 * the one coloured thing, in the app colour. On focus the border becomes 3 px
 * `ink`; on error, 3 px `error`. A closed setting shows its current value.
 */

export interface TextFieldProps extends Omit<ComponentProps<"input">, "className"> {
  /** Label above the box, 14 px medium. */
  label?: ReactNode;
  /** Helper words below the box, 14 px quiet. */
  hint?: ReactNode;
  /** Error words below the box; also turns the border to the error colour. */
  error?: ReactNode;
  className?: string;
}

export function TextField({ label, hint, error, className, id, ...rest }: TextFieldProps) {
  const hasError = Boolean(error);
  return (
    <Field.Root invalid={hasError} className={cn("grid w-full", className)}>
      {label && (
        <Field.Label htmlFor={id} className="mb-2 text-sm font-medium text-ink">
          {label}
        </Field.Label>
      )}
      <Field.Control
        id={id}
        className={cn(
          "h-15 min-w-0 rounded-control border-2 border-edge bg-paper px-4 text-base text-ink caret-accent",
          "placeholder:text-quiet md:h-13",
          "outline-none focus:border-[3px] focus:border-ink",
          "data-[invalid]:border-[3px] data-[invalid]:border-error",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
        {...rest}
      />
      {hint && !hasError && (
        <Field.Description className="mt-1 text-sm text-quiet">{hint}</Field.Description>
      )}
      {hasError && (
        <Field.Error match={true} className="mt-1 text-sm text-error">
          {error}
        </Field.Error>
      )}
    </Field.Root>
  );
}
