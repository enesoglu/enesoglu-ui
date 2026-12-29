"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * Two to five short choices side by side in one box, parted by 1 px lines.
 * The chosen one is 800 `ink` with the dot before it, as the current tab is.
 * The words never move: the dot has its own place. When the choices do not fit
 * in one line they take the next. Underneath it is a radio group, or a
 * checkbox group with `multiple`, so forms and screen readers know it.
 */

export interface SegmentedItem {
  /** The words, or an icon with an `aria-label` below. */
  label: ReactNode;
  /** The value this choice stands for. */
  value: string;
  /** Off: 40 % and no pointer. */
  disabled?: boolean;
  /** Name for screen readers when the label is an icon. */
  "aria-label"?: string;
}

interface SharedProps
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "children" | "className">,
    FieldWords {
  /** The choices, in order. */
  items: SegmentedItem[];
  /** Identifies the choice in a form. */
  name?: string;
  /** A choice is needed before the form is sent. */
  required?: boolean;
  /** Turns the whole control off. */
  disabled?: boolean;
  className?: string;
}

interface SingleProps {
  /** Lets more than one be chosen; the value is then a list. */
  multiple?: false;
  /** Controlled choice. */
  value?: string | null;
  /** Starting choice. */
  defaultValue?: string;
  /** Called with the new choice. */
  onValueChange?: (value: string) => void;
}

interface MultipleProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type SegmentedProps = SharedProps & (SingleProps | MultipleProps);

const dot = cn(
  "absolute -start-4 top-1/2 -mt-[4.5px] size-[9px] scale-0 rounded-full bg-accent-text outline-none",
  "transition-transform duration-dot ease-brand data-[checked]:scale-100 motion-reduce:transition-none",
);

function Segment({ item, off, children }: { item: SegmentedItem; off?: boolean; children: ReactNode }) {
  return (
    <label
      className={cn(
        "group relative flex min-h-[calc(var(--control-height)-4px)] min-w-fit flex-1 cursor-pointer items-center justify-center bg-paper px-7 py-2 text-center text-base select-none",
        // the ring is drawn inside, because the box cuts off what sticks out
        "after:pointer-events-none after:absolute after:inset-1 after:rounded-item has-focus-visible:after:outline-3 has-focus-visible:after:outline-ink",
        off ? "pointer-events-none text-quiet" : "text-ink",
      )}
    >
      <span className={cn("relative grid min-w-0", item.disabled && !off && "opacity-40")}>
        {children}
        {/* keeps the width of the bold words, so nothing moves when it is chosen */}
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-extrabold">
          {item.label}
        </span>
        <span className="col-start-1 row-start-1 grid place-items-center font-medium group-has-data-checked:font-extrabold">
          {item.label}
        </span>
      </span>
    </label>
  );
}

export function Segmented(props: SegmentedProps) {
  const {
    items,
    label,
    hint,
    error,
    name,
    required,
    requiredLabel,
    disabled,
    id,
    className,
    multiple,
    value,
    defaultValue,
    onValueChange,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    ...group
  } = props;
  const [own, setOwn] = useState<string[]>(Array.isArray(defaultValue) ? defaultValue : []);
  const chosen = Array.isArray(value) ? value : own;
  const firstEnabled = items.findIndex((item) => !item.disabled);
  // which of the two shapes it is follows from `multiple`
  const change = onValueChange as ((value: string | string[]) => void) | undefined;
  const box = cn(
    "flex w-full min-w-0 flex-wrap gap-px overflow-hidden rounded-control bg-line",
    error ? "-my-px border-[3px] border-error" : cn("border-2", disabled ? "border-edge/40" : "border-edge"),
    disabled && "cursor-not-allowed",
  );
  return (
    <Field
      group
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={describedBy}
      className={className}
    >
      {(control) => {
        const shared = {
          ...group,
          ...control,
          "aria-labelledby": labelledBy ?? control["aria-labelledby"],
          disabled,
          className: box,
        };
        return multiple ? (
          <BaseCheckboxGroup
            {...shared}
            value={chosen}
            onValueChange={(next) => {
              // in the order of the choices, not of the presses
              const sorted = items.map((item) => item.value).filter((one) => next.includes(one));
              setOwn(sorted);
              change?.(sorted);
            }}
          >
            {items.map((item, index) => (
              <Segment key={item.value} item={item} off={disabled}>
                <BaseCheckbox.Root
                  name={name}
                  value={item.value}
                  disabled={item.disabled}
                  required={required && index === firstEnabled && chosen.length === 0}
                  aria-label={item["aria-label"]}
                  className={dot}
                />
              </Segment>
            ))}
          </BaseCheckboxGroup>
        ) : (
          <BaseRadioGroup
            {...shared}
            name={name}
            required={required}
            value={Array.isArray(value) ? undefined : value}
            defaultValue={Array.isArray(defaultValue) ? undefined : defaultValue}
            onValueChange={(next) => change?.(next as string)}
          >
            {items.map((item) => (
              <Segment key={item.value} item={item} off={disabled}>
                <BaseRadio.Root
                  value={item.value}
                  disabled={item.disabled}
                  aria-label={item["aria-label"]}
                  className={dot}
                />
              </Segment>
            ))}
          </BaseRadioGroup>
        );
      }}
    </Field>
  );
}
