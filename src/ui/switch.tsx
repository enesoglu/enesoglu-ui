import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";

/**
 * The switch is a plain dot: a 56 × 32 pill, the dot 24 px. On, the pill is
 * the app colour with a white dot at the right; off, paper on a 2 px `edge`
 * border with an `edge` dot at the left. The dot takes 220 ms to cross.
 */

export interface SwitchProps {
  /** Words beside the pill; the whole row is the hit area. */
  label?: ReactNode;
  /** On state, controlled. */
  checked?: boolean;
  /** Starting state. */
  defaultChecked?: boolean;
  /** Called on every change. */
  onCheckedChange?: (checked: boolean) => void;
  /** When the switch stands for a setting in a form. */
  name?: string;
  /** Off the page: 40 % and no pointer. */
  disabled?: boolean;
  /** Name for screen readers when there is no visible label. */
  "aria-label"?: string;
  id?: string;
  className?: string;
}

export function Switch({
  label,
  checked,
  defaultChecked,
  onCheckedChange,
  name,
  disabled,
  "aria-label": ariaLabel,
  id,
  className,
}: SwitchProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3",
        disabled && "pointer-events-none opacity-40",
        className,
      )}
    >
      <BaseSwitch.Root
        id={id}
        name={name}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex w-14 shrink-0 items-center rounded-full border-2 bg-paper",
          "outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink",
          "border-edge data-[checked]:border-transparent data-[checked]:bg-accent",
          "transition-[background-color,border-color] duration-220 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
        )}
      >
        <BaseSwitch.Thumb
          className={cn(
            "m-0.5 size-6 rounded-full bg-edge transition-transform duration-220 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            "data-[checked]:translate-x-6 data-[checked]:bg-on-accent",
          )}
        />
      </BaseSwitch.Root>
      {label && <span className="select-none text-base text-ink">{label}</span>}
    </label>
  );
}
