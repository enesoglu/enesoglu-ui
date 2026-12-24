import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";
import { Icon } from "../brand/icon";

/**
 * A 24 px box, radius 7 px, paper on a 2 px `edge` border; checked it is the
 * app colour with a white check. The label is 16 px, the whole row is the hit
 * area and never under 44 px.
 */

export interface CheckboxProps {
  /** Words beside the box; the row is one hit area. */
  label?: ReactNode;
  /** Checked state, controlled. */
  checked?: boolean;
  /** Starting state. */
  defaultChecked?: boolean;
  /** Called on every change. */
  onCheckedChange?: (checked: boolean) => void;
  /** When the box stands for a setting in a form. */
  name?: string;
  /** Off the page: 40 % and no pointer. */
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Checkbox({
  label,
  checked,
  defaultChecked,
  onCheckedChange,
  name,
  disabled,
  id,
  className,
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3",
        disabled && "pointer-events-none opacity-40",
        className,
      )}
    >
      <BaseCheckbox.Root
        id={id}
        name={name}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-[7px] border-2 border-edge bg-paper",
          "outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink",
          "data-[checked]:border-transparent data-[checked]:bg-accent",
        )}
      >
        <BaseCheckbox.Indicator>
          <Icon name="check" size={16} strokeWidth={2.6} className="text-on-accent" />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label && <span className="select-none text-base text-ink">{label}</span>}
    </label>
  );
}
