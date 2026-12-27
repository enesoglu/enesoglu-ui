"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Icon } from "../brand/icon";
import { fieldShell, fieldShellInput, focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Field, type FieldWords } from "./field";

/**
 * A text field for a password, with an eye that shows and hides the letters.
 * Sending the form hides them again, so browsers do not remember the password
 * as plain text.
 *
 * Base UI 1.10 has this part only as a preview whose name will change, so the
 * few lines of behaviour are written here.
 */

export interface PasswordFieldProps extends Omit<ComponentProps<"input">, "type" | "className">, FieldWords {
  /** `current-password` to sign in, `new-password` to choose one: password managers follow it. */
  autoComplete?: string;
  /** Controlled: the letters are shown. */
  revealed?: boolean;
  /** The letters are shown at the start. */
  defaultRevealed?: boolean;
  /** Called when the eye is pressed, or when the form is sent and hides the letters. */
  onRevealedChange?: (revealed: boolean) => void;
  /** Name of the eye. It is a toggle, so the name stays the same in both states. */
  showLabel?: string;
  className?: string;
}

export function PasswordField({
  label,
  hint,
  error,
  required,
  requiredLabel,
  autoComplete = "current-password",
  revealed,
  defaultRevealed = false,
  onRevealedChange,
  showLabel = "Show password",
  disabled,
  id,
  className,
  "aria-describedby": describedBy,
  ...input
}: PasswordFieldProps) {
  const [own, setOwn] = useState(defaultRevealed);
  const shown = revealed ?? own;
  const box = useRef<HTMLDivElement>(null);

  const reveal = (next: boolean) => {
    setOwn(next);
    onRevealedChange?.(next);
  };

  const hide = useRef(() => {});
  useEffect(() => {
    hide.current = () => shown && reveal(false);
  });
  useEffect(() => {
    const form = box.current?.querySelector("input")?.form;
    const onSubmit = () => hide.current();
    form?.addEventListener("submit", onSubmit);
    return () => form?.removeEventListener("submit", onSubmit);
  }, []);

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
        <div ref={box} className={fieldShell}>
          <input
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            {...control}
            {...input}
            type={shown ? "text" : "password"}
            autoComplete={shown ? "off" : autoComplete}
            required={required}
            disabled={disabled}
            className={fieldShellInput}
          />
          <button
            type="button"
            aria-label={showLabel}
            aria-pressed={shown}
            aria-controls={control.id}
            disabled={disabled}
            // the cursor stays in the field when the eye is pressed with a pointer
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => reveal(!shown)}
            className={cn(
              "-me-3 grid size-target shrink-0 cursor-pointer place-items-center rounded-item disabled:pointer-events-none",
              focusRing,
            )}
          >
            <Icon name={shown ? "eye-off" : "eye"} size={20} />
          </button>
        </div>
      )}
    </Field>
  );
}
