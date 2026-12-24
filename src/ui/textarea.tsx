import { useId, type TextareaHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * A multiline field with the same box as the text field: paper on a 2 px
 * `edge` border, radius 14 px, 3 px `ink` on focus and 3 px `error` on error.
 */

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Label above the box, 14 px medium. */
  label?: ReactNode;
  /** Helper words below the box, 14 px quiet. */
  hint?: ReactNode;
  /** Error words below the box; also turns the border to the error colour. */
  error?: ReactNode;
}

export function Textarea({ label, hint, error, className, id, ...rest }: TextareaProps) {
  const fallbackId = useId();
  const boxId = id ?? fallbackId;
  const descriptionId = useId();
  const describedBy = error ?? hint ? descriptionId : undefined;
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
        aria-describedby={describedBy}
        aria-invalid={error !== undefined || undefined}
        className={cn(
          "min-h-30 rounded-control border-2 border-edge bg-paper p-4 text-base text-ink caret-accent",
          "placeholder:text-quiet",
          "outline-none focus:border-[3px] focus:border-ink",
          "aria-invalid:border-[3px] aria-invalid:border-error",
        )}
        {...rest}
      />
      {(error ?? hint) && (
        <p id={descriptionId} className={cn("text-sm", error ? "text-error" : "text-quiet")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
