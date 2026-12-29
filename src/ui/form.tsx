"use client";

import {
  Fragment,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { Icon } from "../brand/icon";
import { focusRing, rows } from "../lib/styles";
import { cn } from "../lib/utils";

/**
 * A form that writes its errors into its fields. On send it asks the browser
 * which fields are wrong, shows their words in place, and goes to the first
 * one. What `onSubmit` returns, such as the errors of a server, is shown the
 * same way. When `onSubmit` fails, the form says so and can be sent again. An
 * error leaves as soon as its field changes. A reset gives every field its
 * first value back.
 */

/** Words by the `name` of a field. Under a name that no field has, they stand above the form. */
export type FormErrors = Record<string, ReactNode>;

export interface FormState {
  /** The words for one field, to hand to its `error`. */
  error: (name: string) => ReactNode;
  /** `onSubmit` is still running: for the `busy` of the button. */
  submitting: boolean;
}

export interface FormProps extends Omit<ComponentProps<"form">, "onSubmit" | "children"> {
  /** The fields, or a function that gets `error` and `submitting`. Inside other components use `useFormState`. */
  children: ReactNode | ((form: FormState) => ReactNode);
  /** Runs when every field is right. Return errors by field name, or a promise of them, to show them. */
  onSubmit?: (data: FormData, event: FormEvent<HTMLFormElement>) => unknown;
  /** Words above the form when `onSubmit` throws or its promise fails, or a function that makes them from the error. */
  failedLabel?: ReactNode | ((error: unknown) => ReactNode);
  /** Errors from outside, such as those of a page that a server rendered. */
  errors?: FormErrors;
  /** Words for what the browser finds wrong; without it, the browser's own words in its own language. */
  messageFor?: (name: string, validity: ValidityState) => ReactNode;
  /** Words above a list of all errors, for a form longer than the screen. Without it there is no list. */
  summary?: ReactNode | ((count: number) => ReactNode);
}

const FormContext = createContext<FormState>({ error: () => undefined, submitting: false });

/** The state of the form around a component. */
export const useFormState = () => useContext(FormContext);

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const controlsOf = (form: HTMLFormElement) => [...form.elements].filter((one): one is Control => "validity" in one && "name" in one);
/** A combobox with several values keeps its name in `data-name`. */
const nameOf = (control: Control) => control.name || control.dataset.name || "";

const valueOf = (form: HTMLFormElement, name: string) =>
  JSON.stringify([
    ...new FormData(form).getAll(name).map((one) => (typeof one === "string" ? one : [one.name, one.size, one.lastModified])),
    // a control found by `data-name` sends nothing, yet what is typed into it changes the field
    ...controlsOf(form).filter((control) => !control.name && control.dataset.name === name).map((control) => control.value),
  ]);

export function Form({
  children,
  onSubmit,
  failedLabel = "That did not work. Try again.",
  errors,
  messageFor,
  summary,
  className,
  ref,
  ...rest
}: FormProps) {
  const [shown, setShown] = useState<FormErrors>(errors ?? {});
  const [submitting, setSubmitting] = useState(false);
  const [unknown, setUnknown] = useState<string[]>([]);
  const [failed, setFailed] = useState<{ error: unknown }>();
  const [round, setRound] = useState(0);
  const running = useRef(false);
  const inside = useRef<HTMLDivElement>(null);
  /** What each wrong field held when its error came. */
  const held = useRef<Record<string, string>>({});

  const formNow = () => inside.current?.closest("form") ?? null;
  const focus = (name: string) => {
    const form = formNow();
    if (form) controlsOf(form).find((control) => nameOf(control) === name && !control.disabled)?.focus();
  };

  const show = (next: FormErrors) => {
    const form = formNow();
    if (!form) return;
    const names = Object.keys(next).filter((name) => next[name]);
    const known = [...new Set(controlsOf(form).map(nameOf))];
    held.current = Object.fromEntries(names.map((name) => [name, valueOf(form, name)]));
    // in the order of the page
    const ordered = [...known.filter((name) => names.includes(name)), ...names.filter((name) => !known.includes(name))];
    setUnknown(ordered.filter((name) => !known.includes(name)));
    setShown(Object.fromEntries(ordered.map((name) => [name, next[name]])));
    return known.find((name) => names.includes(name));
  };

  useEffect(() => {
    if (errors) show(errors);
    // only new errors, not every render
  }, [errors]);

  const showAndGo = (next: FormErrors) => {
    let first: string | undefined;
    // the words have to be on the page before the field is read out
    flushSync(() => {
      first = show(next);
    });
    if (first !== undefined) focus(first);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    if (running.current) return event.preventDefault();
    setFailed(undefined);

    const wrong = controlsOf(form).filter((control) => control.willValidate && !control.validity.valid);
    if (wrong.length > 0) {
      event.preventDefault();
      const found: FormErrors = {};
      for (const control of wrong) {
        const name = nameOf(control);
        // without a name there is no place for the words: the browser shows its own
        if (!name) return void control.reportValidity();
        found[name] ??= messageFor?.(name, control.validity) ?? control.validationMessage;
      }
      return showAndGo(found);
    }

    show({});
    // no `onSubmit`: the browser or React's `action` goes on
    if (!onSubmit) return;
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    running.current = true;
    try {
      const answer = onSubmit(new FormData(form, submitter), event);
      if (answer instanceof Promise) setSubmitting(true);
      const next = await answer;
      if (next && typeof next === "object" && Object.values(next).some(Boolean)) showAndGo(next as FormErrors);
    } catch (error) {
      setFailed({ error });
      // the visitor has words now; the console and the error tracker of the app still hear of it
      reportError(error);
    } finally {
      running.current = false;
      setSubmitting(false);
    }
  };

  // Not every field sends a change event, and lists live outside the form. So
  // after anything that happened, the wrong fields are compared with before.
  const recheck = () => {
    if (Object.keys(shown).length === 0) return;
    setTimeout(() => {
      const form = formNow();
      if (!form) return;
      setShown((now) => {
        const left = Object.entries(now).filter(([name]) => valueOf(form, name) === held.current[name]);
        return left.length === Object.keys(now).length ? now : Object.fromEntries(left);
      });
    });
  };

  const state: FormState = { error: (name) => shown[name], submitting };
  const names = Object.keys(shown);
  const general = names.filter((name) => unknown.includes(name));
  const listed = names.filter((name) => !unknown.includes(name));
  return (
    <FormContext value={state}>
      <form
        {...rest}
        ref={ref}
        noValidate
        onSubmit={submit}
        onInput={(event) => {
          rest.onInput?.(event);
          recheck();
        }}
        onClick={(event) => {
          rest.onClick?.(event);
          recheck();
        }}
        onKeyUp={(event) => {
          rest.onKeyUp?.(event);
          recheck();
        }}
        onReset={(event) => {
          rest.onReset?.(event);
          if (event.defaultPrevented) return;
          setShown({});
          setFailed(undefined);
          // lists, switches and sliders do not hear a reset: they start again
          setRound((now) => now + 1);
        }}
        className={cn("grid gap-6", className)}
      >
        <div ref={inside} role="alert" className="grid gap-4 empty:hidden">
          {failed && (
            <p className="flex gap-2 text-base text-error">
              <Icon name="alert" size={20} className="mt-0.5" />
              <span className="min-w-0">{typeof failedLabel === "function" ? failedLabel(failed.error) : failedLabel}</span>
            </p>
          )}
          {general.map((name) => (
            <p key={name} className="flex gap-2 text-base text-error">
              <Icon name="alert" size={20} className="mt-0.5" />
              <span className="min-w-0">{shown[name]}</span>
            </p>
          ))}
          {summary && listed.length > 0 && (
            <div>
              <p className="mb-3 flex gap-2 text-base font-bold text-error">
                <Icon name="alert" size={20} className="mt-0.5" />
                <span className="min-w-0">{typeof summary === "function" ? summary(listed.length) : summary}</span>
              </p>
              <ul className={rows}>
                {listed.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => focus(name)}
                      className={cn("flex min-h-target w-full cursor-pointer items-center justify-between gap-4 py-2 text-start text-base text-ink", focusRing)}
                    >
                      <span className="min-w-0">{shown[name]}</span>
                      <Icon name="right" size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Fragment key={round}>{typeof children === "function" ? children(state) : children}</Fragment>
      </form>
    </FormContext>
  );
}
