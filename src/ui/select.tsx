import { Select as BaseSelect } from "@base-ui/react/select";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";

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
    > {
  /** Options to pick from. */
  options: SelectOption[];
  /** Label above the box, 14 px medium. */
  label?: ReactNode;
  /** Helper words below the box, 14 px quiet. */
  hint?: ReactNode;
  /** Error words below the box; also turns the border to the error colour. */
  error?: ReactNode;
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
          aria-describedby={cn(describedBy, words && descriptionId) || undefined}
          aria-invalid={hasError || undefined}
          className={cn(
            "flex h-15 cursor-pointer items-center justify-between gap-4 rounded-control border-2 border-edge bg-paper px-4 md:h-13",
            "text-base text-ink outline-none focus:border-[3px] focus:border-ink data-[popup-open]:border-[3px] data-[popup-open]:border-ink",
            "aria-invalid:border-[3px] aria-invalid:border-error",
            "disabled:cursor-not-allowed disabled:opacity-40",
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
          <BaseSelect.Positioner align="start" sideOffset={6} className="z-50 outline-none">
            <BaseSelect.Popup
              data-app={app}
              className={cn(
                "max-h-72 min-w-(--trigger-width) overflow-auto rounded-control border border-line bg-paper p-1.5",
                "text-base text-ink outline-none",
              )}
            >
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  className={cn(
                    "group flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] px-4 py-2.5 outline-none",
                    "data-[highlighted]:bg-line data-[selected]:font-extrabold",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="invisible size-[9px] shrink-0 rounded-full bg-accent-text group-data-[selected]:visible"
                  />
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                </BaseSelect.Item>
              ))}
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {words && (
        <p id={descriptionId} className={cn("text-sm", hasError ? "text-error" : "text-quiet")}>
          {words}
        </p>
      )}
    </div>
  );
}
