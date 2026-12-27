"use client";

import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import { Fragment, type ReactNode, type Ref } from "react";
import { fieldShell } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Field, type FieldWords } from "./field";

/**
 * A code from a message, one figure at a time in one box. A dot stands for
 * every figure that is still missing, and the one to type now has the app
 * colour. A pasted code fills all of them, and phones offer the code they
 * just received.
 */

export interface OtpFieldProps extends FieldWords {
  /** Label above the control; it names the field. */
  label: ReactNode;
  /** How many figures the code has. */
  length?: number;
  /** Controlled code. */
  value?: string;
  /** Starting code. */
  defaultValue?: string;
  /** Called on every figure. */
  onValueChange?: (value: string) => void;
  /** Called when the last figure is in. */
  onComplete?: (value: string) => void;
  /** Sends the form when the last figure is in. */
  autoSubmit?: boolean;
  /** Hides the figures, for a PIN. */
  mask?: boolean;
  /** What the code is made of. */
  characters?: "numeric" | "alpha" | "alphanumeric";
  /** A gap after this many figures; `0` is none. Codes of six and more are halved. */
  split?: number;
  /** Name of the figures after the first one, for screen readers. */
  slotLabel?: (position: number, length: number) => string;
  /** Identifies the code in a form. */
  name?: string;
  /** Id of the form, when the field stands outside it. */
  form?: string;
  /** The code is needed before the form is sent. */
  required?: boolean;
  /** Turns the field off. */
  disabled?: boolean;
  /** Shows the code without letting it change. */
  readOnly?: boolean;
  /** Puts the cursor in the first figure when the page opens. */
  autoFocus?: boolean;
  /** Id of the first figure. */
  id?: string;
  /** Ids of other words that describe the field. */
  "aria-describedby"?: string;
  /** The first figure's input. */
  ref?: Ref<HTMLInputElement>;
  className?: string;
}

export function OtpField({
  label,
  hint,
  error,
  requiredLabel,
  length = 6,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  autoSubmit,
  mask,
  characters = "numeric",
  split = length >= 6 && length % 2 === 0 ? length / 2 : 0,
  slotLabel = (position, total) => `Character ${position} of ${total}`,
  name,
  form,
  required,
  disabled,
  readOnly,
  autoFocus,
  id,
  "aria-describedby": describedBy,
  ref,
  className,
}: OtpFieldProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={describedBy}
      className={cn("max-w-fit", className)}
    >
      {({ id: inputId, "aria-describedby": words, ...control }) => (
        <BaseOTPField.Root
          id={inputId}
          aria-describedby={words}
          length={length}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange && ((next) => onValueChange(next))}
          onValueComplete={onComplete && ((next) => onComplete(next))}
          autoSubmit={autoSubmit}
          mask={mask}
          validationType={characters}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className={cn(fieldShell, "w-fit max-w-full gap-0! px-1!")}
        >
          {Array.from({ length }, (_, index) => (
            <Fragment key={index}>
              {split > 0 && index > 0 && index % split === 0 && <span aria-hidden="true" className="w-3 shrink-0" />}
              <span className="group relative h-full w-target min-w-0 shrink">
                <BaseOTPField.Input
                  {...control}
                  ref={index === 0 ? ref : undefined}
                  autoFocus={autoFocus && index === 0}
                  aria-label={index === 0 ? undefined : slotLabel(index + 1, length)}
                  aria-describedby={index === 0 ? words : undefined}
                  placeholder="•"
                  className={cn(
                    "size-full bg-transparent text-center text-[22px] font-bold tabular-nums caret-accent outline-none",
                    "placeholder:text-edge focus:placeholder:text-accent-text disabled:cursor-not-allowed",
                  )}
                />
                {/* a figure that is typed over keeps the dot under it */}
                <Dot size={6} className="absolute inset-x-0 bottom-1 mx-auto invisible group-has-[input:focus:not(:placeholder-shown)]:visible" />
              </span>
            </Fragment>
          ))}
        </BaseOTPField.Root>
      )}
    </Field>
  );
}
