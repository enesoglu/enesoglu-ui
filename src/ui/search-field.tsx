"use client";

import { useRef, type ComponentProps, type Ref } from "react";
import { Icon } from "../brand/icon";
import { fieldShell, fieldShellInput, focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Field, type FieldWords } from "./field";

/**
 * A text field for searching. The magnifier gives way to the hopping dot while
 * results are on their way; the cross shows once there are words and empties
 * the field, as Escape does. Without a visible `label` it is named by
 * `aria-label`.
 */

export interface SearchFieldProps extends Omit<ComponentProps<"input">, "type" | "className">, FieldWords {
  /** Called with the words on every change, `""` when they are cleared. */
  onValueChange?: (value: string) => void;
  /** Called with the words on Enter. Without it, Enter submits the form as usual. */
  onSearch?: (value: string) => void;
  /** Results are on their way: the dot hops in place of the magnifier. */
  loading?: boolean;
  /** Read out by screen readers while loading. */
  loadingLabel?: string;
  /** Name of the cross. */
  clearLabel?: string;
  className?: string;
}

const assign = <T,>(ref: Ref<T> | undefined, value: T | null) => {
  if (typeof ref === "function") return ref(value);
  if (ref) ref.current = value;
};

export function SearchField({
  label,
  hint,
  error,
  required,
  requiredLabel,
  onValueChange,
  onSearch,
  loading = false,
  loadingLabel = "Searching",
  clearLabel = "Clear",
  id,
  className,
  ref,
  onChange,
  onKeyDown,
  placeholder = "Search",
  "aria-label": name = label ? undefined : "Search",
  "aria-describedby": describedBy,
  ...input
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // through the DOM, so `onChange` runs and a field without `value` is emptied too
  const clear = () => {
    const field = inputRef.current;
    if (!field) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, "");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
  };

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
      {(control) => (
        <div className={fieldShell}>
          <span className="grid size-5 shrink-0 place-items-center text-quiet">
            {loading ? <Dot hop /> : <Icon name="search" size={20} />}
          </span>
          <input
            enterKeyHint="search"
            autoComplete="off"
            {...control}
            {...input}
            ref={(element) => {
              inputRef.current = element;
              const cleanup = assign(ref, element);
              return () => {
                inputRef.current = null;
                if (typeof cleanup === "function") cleanup();
                else assign(ref, null);
              };
            }}
            type="search"
            required={required}
            aria-label={name}
            placeholder={placeholder}
            onChange={(event) => {
              onChange?.(event);
              onValueChange?.(event.target.value);
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented || event.nativeEvent.isComposing) return;
              if (event.key === "Escape" && event.currentTarget.value && !input.readOnly) {
                // the first Escape empties the field, the next one may close the window around it
                event.preventDefault();
                event.stopPropagation();
                clear();
              }
              if (event.key === "Enter" && onSearch) {
                event.preventDefault();
                onSearch(event.currentTarget.value);
              }
            }}
            className={cn(fieldShellInput, "peer appearance-none [&::-webkit-search-cancel-button]:hidden")}
          />
          {!input.disabled && !input.readOnly && (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={clear}
              className={cn(
                "-me-3 grid size-target shrink-0 cursor-pointer place-items-center rounded-item peer-placeholder-shown:hidden",
                focusRing,
              )}
            >
              <Icon name="x" size={18} />
            </button>
          )}
          <span role="status" className="sr-only">
            {loading ? loadingLabel : ""}
          </span>
        </div>
      )}
    </Field>
  );
}
