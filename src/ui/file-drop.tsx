"use client";

import { useEffect, useEffectEvent, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { rows } from "../lib/styles";
import { cn } from "../lib/utils";
import { CloseButton } from "./close-button";
import { Field, type FieldWords } from "./field";
import { Progress } from "./progress";

/**
 * A place to drop files on, or to press and choose them. While files hang over
 * it, the dot grows behind the arrow. Chosen files stand below as rows with
 * their size, their progress and a cross. Underneath is the browser's own file
 * input, so the form sends the files and the keyboard works.
 */

export type FileRejection = "type" | "size" | "count";

/** What a row says about its file. */
export interface FileState {
  /** How much is sent, 0 to 100: draws the bar. */
  progress?: number;
  /** Words in place of the size, such as "Sent". */
  note?: ReactNode;
  /** What went wrong with this file. */
  error?: ReactNode;
}

export interface FileDropProps
  extends Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange" | "className" | "children">,
    FieldWords {
  /** Endings and types that are taken, such as `image/*,.pdf`; the rest is turned away. */
  accept?: string;
  /** Takes more than one file; new ones are added to the list. */
  multiple?: boolean;
  /** Largest file, in bytes. */
  maxSize?: number;
  /** Most files in the list. */
  maxFiles?: number;
  /** Controlled list of files. */
  value?: File[];
  /** Called with the whole list when files are added or removed. */
  onValueChange?: (files: File[]) => void;
  /** Called with the files that were turned away, and why. */
  onReject?: (rejected: { file: File; reason: FileRejection }[]) => void;
  /** Progress, words or an error for the row of a file. */
  stateOf?: (file: File) => FileState | undefined;
  /** Bold words in the box. */
  prompt?: ReactNode;
  /** Quiet words under them, such as what is taken. */
  details?: ReactNode;
  /** Words for a file that is turned away. */
  rejectText?: (file: File, reason: FileRejection) => string;
  /** Name of the cross of a row. */
  removeLabel?: (name: string) => string;
  /** Name of the list of files. */
  listLabel?: string;
  /** Language of the sizes. */
  locale?: Intl.LocalesArgument;
  className?: string;
}

const units = ["byte", "kilobyte", "megabyte", "gigabyte"];

function sizeOf(bytes: number, locale: Intl.LocalesArgument) {
  const step = Math.min(bytes < 1 ? 0 : Math.floor(Math.log10(bytes) / 3), units.length - 1);
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[step],
    maximumFractionDigits: step > 1 ? 1 : 0,
  }).format(bytes / 1000 ** step);
}

/** The rule of the `accept` attribute, which browsers do not apply to dropped files. */
function accepts(file: File, accept: string | undefined) {
  const rules = (accept ?? "").split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  const type = file.type.toLowerCase();
  return (
    rules.length === 0 ||
    rules.some((rule) =>
      rule.startsWith(".")
        ? file.name.toLowerCase().endsWith(rule)
        : rule.endsWith("/*")
          ? type.startsWith(rule.slice(0, -1))
          : type === rule,
    )
  );
}

const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export function FileDrop({
  label,
  hint,
  error,
  required,
  requiredLabel,
  accept,
  multiple = false,
  maxSize,
  maxFiles = Infinity,
  value,
  onValueChange,
  onReject,
  stateOf,
  prompt = multiple ? "Drop files here or choose them" : "Drop a file here or choose one",
  details,
  locale = "en",
  rejectText = (file, reason) =>
    reason === "type"
      ? `${file.name} is not a file that is taken here.`
      : reason === "size"
        ? `${file.name} is larger than ${sizeOf(maxSize ?? 0, locale)}.`
        : `${file.name} is one too many: ${maxFiles} at most.`,
  removeLabel = (name) => `Remove ${name}`,
  listLabel = "Chosen files",
  disabled,
  id,
  className,
  "aria-describedby": describedBy,
  ...input
}: FileDropProps) {
  const [own, setOwn] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const files = value ?? own;
  const words = error || (refused.length > 0 && refused.map((line) => <span key={line} className="block">{line}</span>));

  // the browser's input holds what the list shows, so a form sends exactly that
  const inBrowser = () => box.current?.querySelector("input");
  useEffect(() => {
    const field = inBrowser();
    if (!field || typeof DataTransfer === "undefined") return;
    const list = new DataTransfer();
    for (const file of files) list.items.add(file);
    field.files = list.files;
  });
  const change = (next: File[]) => {
    setOwn(next);
    onValueChange?.(next);
  };

  const onReset = useEffectEvent(() => {
    setRefused([]);
    if (files.length > 0) change([]);
  });
  useEffect(() => {
    const form = inBrowser()?.form;
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, []);

  const add = (added: File[]) => {
    if (added.length === 0) return;
    const rejected: { file: File; reason: FileRejection }[] = [];
    const next = multiple ? [...files] : [];
    const most = multiple ? maxFiles : 1;
    for (const file of added) {
      if (next.some((one) => same(one, file))) continue;
      const reason = !accepts(file, accept)
        ? "type"
        : maxSize !== undefined && file.size > maxSize
          ? "size"
          : next.length >= most
            ? "count"
            : undefined;
      if (reason) rejected.push({ file, reason });
      else next.push(file);
    }
    setRefused(rejected.map(({ file, reason }) => rejectText(file, reason)));
    if (rejected.length > 0) onReject?.(rejected);
    // a single file that was turned away leaves the one before it in place
    if (next.length > 0 && (next.length !== files.length || next.some((file, index) => file !== files[index]))) change(next);
  };

  return (
    <Field
      label={label}
      hint={hint}
      error={words}
      required={required}
      requiredLabel={requiredLabel}
      id={id}
      aria-describedby={describedBy}
      className={className}
    >
      {(control) => (
        <div ref={box} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <div
            role="group"
            aria-disabled={disabled || undefined}
            className={cn(
              "relative flex min-h-30 items-center gap-4 rounded-control bg-paper px-5 py-5",
              disabled ? "text-quiet before:opacity-40" : "text-ink",
              // drawn inside, so a thicker line moves nothing
              "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit]",
              over
                ? "before:border-3 before:border-ink"
                : words
                  ? "before:border-3 before:border-error"
                  : "before:border-2 before:border-dashed before:border-edge",
              "has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink",
            )}
          >
            <input
              {...control}
              {...input}
              type="file"
              accept={accept}
              multiple={multiple}
              required={required}
              disabled={disabled}
              // over the whole box: it takes the press and the drop by itself
              className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              onChange={(event) => add([...(event.target.files ?? [])])}
              onDragEnter={() => setOver(true)}
              onDragLeave={() => setOver(false)}
              onDrop={(event) => {
                setOver(false);
                // read here, because a browser drops only the first file into a single input
                event.preventDefault();
                add([...event.dataTransfer.files]);
              }}
            />
            <span aria-hidden="true" className="relative grid size-target shrink-0 place-items-center">
              <span
                className={cn(
                  "absolute inset-0 rounded-full bg-accent transition-transform duration-dot ease-brand motion-reduce:transition-none",
                  over ? "scale-100" : "scale-0",
                )}
              />
              <Icon name="upload" className={cn("relative transition-colors duration-dot", over && "text-on-accent", disabled && "opacity-40")} />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-bold">{prompt}</span>
              {details && <span className="mt-0.5 block text-sm text-quiet">{details}</span>}
            </span>
          </div>
          <span role="status" className="sr-only">
            {refused.join(" ")}
          </span>
          {files.length > 0 && (
            <ul aria-label={listLabel} className={rows}>
              {files.map((file, index) => {
                const state = stateOf?.(file);
                return (
                  <li key={`${file.name}-${file.size}-${file.lastModified}`} className="flex min-h-row items-center gap-3 py-1.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="truncate text-base text-ink">{file.name}</span>
                        {!state?.error && (
                          <span className="shrink-0 text-sm text-quiet tabular-nums">{state?.note ?? sizeOf(file.size, locale)}</span>
                        )}
                      </div>
                      {state?.error ? (
                        <p className="flex items-center gap-1.5 text-sm text-error">
                          <Icon name="alert" size={16} />
                          {state.error}
                        </p>
                      ) : (
                        state?.progress !== undefined && <Progress value={state.progress} aria-label={file.name} className="mt-1.5" />
                      )}
                    </div>
                    {!disabled && (
                      <CloseButton
                        aria-label={removeLabel(file.name)}
                        className="-me-3"
                        onClick={() => {
                          setRefused([]);
                          change(files.filter((_, at) => at !== index));
                          inBrowser()?.focus();
                        }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Field>
  );
}
