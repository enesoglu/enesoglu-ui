import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * A multiline field with the same box as the text field: paper on a 2 px
 * `edge` border, radius 14 px, 3 px `ink` on focus and 3 px `error` on error.
 */

export interface TextareaProps extends ComponentProps<"textarea"> {
  /** Label above the box, 14 px medium. */
  label?: ReactNode;
  /** Helper words below the box, 14 px quiet. */
  hint?: ReactNode;
  /** Error words below the box; also turns the border to the error colour. */
  error?: ReactNode;
}

export function Textarea({
  label,
  hint,
  error,
  className,
  id,
  "aria-describedby": describedBy,
  ...rest
}: TextareaProps) {
  const fallbackId = useId();
  const boxId = id ?? fallbackId;
  const descriptionId = useId();
  const hasError = Boolean(error);
  const words = hasError ? error : hint;
  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      {label && (
        <label htmlFor={boxId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        id={boxId}
        rows={3}
        aria-describedby={cn(describedBy, words && descriptionId) || undefined}
        aria-invalid={hasError || undefined}
        className={cn(
          "min-h-30 rounded-control border-2 border-edge bg-paper p-4 text-base text-ink caret-accent",
          "placeholder:text-quiet",
          "outline-none focus:border-[3px] focus:border-ink",
          "aria-invalid:border-[3px] aria-invalid:border-error",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
        {...rest}
      />
      {words && (
        <p id={descriptionId} className={cn("text-sm", hasError ? "text-error" : "text-quiet")}>
          {words}
        </p>
      )}
    </div>
  );
}
