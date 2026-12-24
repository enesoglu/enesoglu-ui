import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";import type { ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * A 24 px circle on a 2 px ring; picked, the ring and the 12 px dot take the
 * app colour. One radio group per setting; the whole row is the hit area.
 */

export interface RadioOption {
  /** Words beside the circle. */
  label: ReactNode;
  /** The value this choice stands for. */
  value: string;
  /** Off the page: 40 % and no pointer. */
  disabled?: boolean;
}

export interface RadioProps {
  /** The choices, one per row. */
  options: RadioOption[];
  /** Group label for screen readers. */
  "aria-label"?: string;
  /** Controlled value of the picked choice. */
  value?: string;
  /** Starting value. */
  defaultValue?: string;
  /** Called with the picked value. */
  onValueChange?: (value: string) => void;
  /** Group name when the setting belongs to a form. */
  name?: string;
  className?: string;
}

export function Radio({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  className,
  ...group
}: RadioProps) {
  return (
    <RadioGroup
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      name={name}
      className={cn("grid gap-3", className)}
      {...group}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            "flex min-h-11 cursor-pointer items-center gap-3",
            option.disabled && "pointer-events-none opacity-40",
          )}
        >
          <BaseRadio.Root
            value={option.value}
            disabled={option.disabled}
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full border-2 border-edge bg-paper",
              "outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink",
              "data-[checked]:border-accent-text",
            )}
          >
            <BaseRadio.Indicator className="size-3 rounded-full bg-accent-text" />
          </BaseRadio.Root>
          <span className="select-none text-base text-ink">{option.label}</span>
        </label>
      ))}
    </RadioGroup>
  );
}
