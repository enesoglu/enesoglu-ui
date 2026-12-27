"use client";

import { Select as BaseSelect } from "@base-ui/react/select";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { fieldBox, listItem, listItemDot, popupLayer, popupList, popupSurface } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Field, type FieldWords } from "./field";

/**
 * A select that looks like the text field until it opens. The box is 52 px
 * (60 px on phones), radius 14 px, paper on a 2 px `edge` border; the value is
 * ink, the missing value is quiet, the chevron is 18 px at the right. The open
 * list is paper on a 1 px `line` border, radius 14 px; the chosen item is bold
 * `ink` with the small dot in front, like the current tab, and the highlighted
 * one has a `line` background.
 */

export interface SelectOption {
  label: ReactNode;
  value: string;
}

type RootProps = BaseSelect.Root.Props<string>;

export interface SelectProps
  extends Omit<ComponentProps<"button">, "value" | "defaultValue" | "children" | "className" | "name" | "disabled" | "form">,
    Pick<
      RootProps,
      "name" | "disabled" | "required" | "form" | "readOnly" | "inputRef" | "autoComplete" | "open" | "defaultOpen" | "onOpenChange"
    >,
    FieldWords {
  /** Options to pick from. */
  options: SelectOption[];
  /** Controlled value. */
  value?: string | null;
  /** Starting value. */
  defaultValue?: string | null;
  /** Called with the picked value. */
  onValueChange?: (value: string) => void;
  /** Words shown when nothing is picked yet. */
  placeholder?: string;
  /** App colour of the open list, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

export function Select({
  options,
  label,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  name,
  disabled,
  required,
  requiredLabel,
  form,
  readOnly,
  inputRef,
  autoComplete,
  open,
  defaultOpen,
  onOpenChange,
  id,
  className,
  "data-app": app,
  "aria-describedby": describedBy,
  ...trigger
}: SelectProps) {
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
      {({ id: boxId, ...control }) => (
        <BaseSelect.Root
          id={boxId}
          items={options}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange === undefined ? undefined : (next) => onValueChange(next ?? "")}
          name={name}
          disabled={disabled}
          required={required}
          form={form}
          readOnly={readOnly}
          inputRef={inputRef}
          autoComplete={autoComplete}
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
        >
          <BaseSelect.Trigger
            {...trigger}
            {...control}
            className={cn(
              fieldBox,
              "flex h-control w-full cursor-pointer items-center justify-between gap-4",
              "data-[popup-open]:border-[3px] data-[popup-open]:border-ink",
            )}
          >
            <BaseSelect.Value
              placeholder={placeholder}
              className="truncate data-[placeholder]:text-quiet"
            />
            <BaseSelect.Icon>
              <Icon name="down" size={18} />
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
          <BaseSelect.Portal>
            <BaseSelect.Positioner align="start" sideOffset={6} className={popupLayer}>
              <BaseSelect.Popup data-app={app} className={cn(popupSurface, popupList)}>
                {options.map((option) => (
                  <BaseSelect.Item key={option.value} value={option.value} className={listItem}>
                    <Dot className={listItemDot} />
                    <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.Popup>
            </BaseSelect.Positioner>
          </BaseSelect.Portal>
        </BaseSelect.Root>
      )}
    </Field>
  );
}
