"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { fieldShell, fieldShellInput, listItem, listItemDot, popupLayer, popupList, popupSurface } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";
import { Field, type FieldWords } from "./field";

/**
 * A select to type in: the list narrows down with every letter. One value
 * stands in the field as text; with `multiple` the chosen ones stand in it as
 * chips and the box grows with them. The list is the list of the select: the
 * chosen rows are 800 with the dot before them.
 */

export interface ComboboxOption {
  /** Words of the row; typing searches in them. */
  label: string;
  /** The value this row stands for. */
  value: string;
  /** Second line, quiet. */
  description?: ReactNode;
  /** Heading the row stands under. Keep the rows of one group together. */
  group?: string;
  /** Off: 40 % and no pointer. */
  disabled?: boolean;
}

interface SharedProps
  extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "multiple" | "className" | "type" | "name" | "form" | "required" | "disabled" | "readOnly">,
    Pick<BaseCombobox.Root.Props<string>, "name" | "form" | "required" | "disabled" | "readOnly" | "open" | "defaultOpen">,
    FieldWords {
  /** Rows to pick from. */
  options: ComboboxOption[];
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called with the typed words, to fetch rows for them. */
  onQueryChange?: (query: string) => void;
  /** `false` shows `options` as they are, because the server has already searched. */
  filter?: boolean;
  /** Rows are on their way: the dot hops in the list. */
  loading?: boolean;
  /** Offers the typed words as a value of their own when no row has them. */
  allowFree?: boolean;
  /** Language of the search, such as `tr` to find `İzmir` with `i`. */
  locale?: Intl.LocalesArgument;
  /** Words when nothing is found. */
  emptyText?: ReactNode;
  /** Words while loading. */
  loadingText?: ReactNode;
  /** Words of the row that takes the typed words. */
  freeText?: (query: string) => string;
  /** Name of the arrow that opens the list. */
  openLabel?: string;
  /** Name of the cross that empties the field. */
  clearLabel?: string;
  /** Name of the cross on a chip. */
  removeLabel?: (label: string) => string;
  /** App colour of the open list, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

interface SingleProps {
  /** Takes several values, shown as chips; the value is then a list. */
  multiple?: false;
  /** Controlled value; `null` is none. */
  value?: string | null;
  /** Starting value. */
  defaultValue?: string | null;
  /** Called with the picked value, `null` when it is cleared. */
  onValueChange?: (value: string | null) => void;
}

interface MultipleProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = SharedProps & (SingleProps | MultipleProps);

interface Group {
  value: string;
  items: ComboboxOption[];
}

const iconButton = "grid size-target shrink-0 cursor-pointer place-items-center rounded-item";

function Row({ option, words }: { option: ComboboxOption; words: string }) {
  return (
    <BaseCombobox.Item value={option.value} disabled={option.disabled} className={listItem}>
      <Dot className={listItemDot} />
      <span className="min-w-0 break-words">
        {words}
        {option.description && (
          <span className="block text-sm font-normal text-quiet group-data-[highlighted]:text-ink">{option.description}</span>
        )}
      </span>
    </BaseCombobox.Item>
  );
}

export function Combobox(props: ComboboxProps) {
  const {
    options,
    label,
    hint,
    error,
    multiple,
    value,
    defaultValue,
    onValueChange,
    onOpenChange,
    onQueryChange,
    filter = true,
    loading = false,
    allowFree = false,
    locale,
    emptyText = "Nothing found",
    loadingText = "Loading",
    freeText = (query) => `Use “${query}”`,
    openLabel = "Open the list",
    clearLabel = "Clear",
    removeLabel = (name) => `Remove ${name}`,
    placeholder,
    name,
    form,
    required,
    requiredLabel,
    disabled,
    readOnly,
    open,
    defaultOpen,
    id,
    className,
    "data-app": app,
    "aria-describedby": describedBy,
    ...input
  } = props;
  const [query, setQuery] = useState("");
  const [ownValues, setOwnValues] = useState<string[]>(Array.isArray(defaultValue) ? defaultValue : []);
  const values = Array.isArray(value) ? value : ownValues;
  // which of the two shapes it is follows from `multiple`
  const change = onValueChange as ((value: string | string[] | null) => void) | undefined;

  const labels = useMemo(() => new Map(options.map((option) => [option.value, option.label])), [options]);
  // a new search of the server can leave out what is chosen: its words are remembered
  const seen = useRef(new Map<string, string>());
  for (const [one, words] of labels) seen.current.set(one, words);
  // a free value is its own label
  const labelOf = (one: string) => seen.current.get(one) ?? one;

  const collator = useMemo(() => new Intl.Collator(locale, { sensitivity: "accent" }), [locale]);
  const typed = query.trim();
  const free =
    allowFree &&
    typed &&
    !loading &&
    !labels.has(typed) &&
    !options.some((option) => collator.compare(option.label, typed) === 0)
      ? typed
      : undefined;
  const grouped = options.some((option) => option.group);

  const items = useMemo(() => {
    const own: ComboboxOption[] = free ? [{ value: free, label: free }] : [];
    const accessors = {
      getValue: (option: ComboboxOption) => option.value,
      getLabel: (option: ComboboxOption) => option.label,
    };
    if (!grouped) return BaseCombobox.createItems([...options, ...own], accessors);
    const groups: Group[] = [];
    for (const option of options) {
      const title = option.group ?? "";
      const last = groups.at(-1);
      if (last?.value === title) last.items.push(option);
      else groups.push({ value: title, items: [option] });
    }
    if (own.length > 0) groups.push({ value: "", items: own });
    return BaseCombobox.createItems(groups, accessors);
  }, [options, grouped, free]);

  const row = (option: ComboboxOption) => (
    <Row
      key={option.value}
      option={option}
      words={option.value === free && !labels.has(option.value) ? freeText(option.value) : option.label}
    />
  );

  const shared = {
    items,
    itemToStringLabel: labelOf,
    filter: filter ? undefined : null,
    locale,
    autoHighlight: true,
    onInputValueChange: (next: string, { reason }: { reason: string }) => {
      setQuery(reason === "input-change" ? next : "");
      onQueryChange?.(next);
    },
    onOpenChange: onOpenChange && ((next: boolean) => onOpenChange(next)),
    open,
    defaultOpen,
    name,
    form,
    required,
    disabled,
    readOnly,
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
      {(control) => {
        const field = (
          <BaseCombobox.Input
            {...control}
            {...input}
            placeholder={multiple && values.length > 0 ? undefined : placeholder}
            className={cn(fieldShellInput, multiple && "-my-1 h-target! min-w-20", multiple && values.length > 0 && "ps-2")}
          />
        );
        const parts = (
          <>
            <BaseCombobox.InputGroup
              className={cn(
                fieldShell,
                "data-[popup-open]:border-[3px] data-[popup-open]:border-ink",
                multiple && "h-auto! min-h-control py-1.5",
                multiple && values.length > 0 && "ps-1.5!",
              )}
            >
              {multiple ? (
                <BaseCombobox.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-2">
                  {values.map((one) => (
                    <BaseCombobox.Chip
                      key={one}
                      aria-label={labelOf(one)}
                      className="flex h-9 max-w-full items-center rounded-item border border-line ps-3 font-medium outline-none focus:border-ink focus:outline-2 focus:-outline-offset-2 focus:outline-ink"
                    >
                      <span className="truncate">{labelOf(one)}</span>
                      <BaseCombobox.ChipRemove
                        aria-label={removeLabel(labelOf(one))}
                        className="grid size-target shrink-0 cursor-pointer place-items-center text-quiet hover:text-ink"
                      >
                        <Icon name="x" size={16} />
                      </BaseCombobox.ChipRemove>
                    </BaseCombobox.Chip>
                  ))}
                  {field}
                </BaseCombobox.Chips>
              ) : (
                field
              )}
              <span className={cn("-me-3 flex shrink-0", multiple && "-my-1 self-end")}>
                {!multiple && !disabled && !readOnly && (
                  <BaseCombobox.Clear aria-label={clearLabel} className={iconButton}>
                    <Icon name="x" size={18} />
                  </BaseCombobox.Clear>
                )}
                <BaseCombobox.Trigger aria-label={openLabel} className={iconButton}>
                  <Icon name="down" size={18} />
                </BaseCombobox.Trigger>
              </span>
            </BaseCombobox.InputGroup>
            <BaseCombobox.Portal>
              <BaseCombobox.Positioner align="start" sideOffset={6} className={popupLayer}>
                <BaseCombobox.Popup
                  data-app={app}
                  aria-busy={loading || undefined}
                  className={cn(popupSurface, "max-w-(--available-width) min-w-(--anchor-width)")}
                >
                  <BaseCombobox.Status>
                    {loading && (
                      <span className="flex min-h-14 items-center gap-3 px-5.5 text-quiet">
                        <Dot hop />
                        {loadingText}
                      </span>
                    )}
                  </BaseCombobox.Status>
                  <BaseCombobox.Empty>
                    {!loading && <span className="flex min-h-14 items-center px-5.5 text-quiet">{emptyText}</span>}
                  </BaseCombobox.Empty>
                  <BaseCombobox.List aria-label={typeof label === "string" ? label : input["aria-label"]} className={cn(popupList, "min-w-0! overscroll-contain outline-none data-[empty]:p-0", loading && "hidden")}>
                    {grouped
                      ? (group: Group) => (
                          <BaseCombobox.Group key={group.value || "none"} items={group.items}>
                            {group.value && (
                              <BaseCombobox.GroupLabel className="px-4 pt-3 pb-1 text-sm font-medium text-quiet">
                                {group.value}
                              </BaseCombobox.GroupLabel>
                            )}
                            <BaseCombobox.Collection>{row}</BaseCombobox.Collection>
                          </BaseCombobox.Group>
                        )
                      : row}
                  </BaseCombobox.List>
                </BaseCombobox.Popup>
              </BaseCombobox.Positioner>
            </BaseCombobox.Portal>
          </>
        );
        return props.multiple ? (
          <BaseCombobox.Root
            {...shared}
            multiple
            // Base UI names only its hidden values; `Form` finds an empty field by this
            inputRef={(element) => {
              if (element && name) element.dataset.name = name;
            }}
            value={values}
            onValueChange={(next: string[]) => {
              setOwnValues(next);
              change?.(next);
            }}
          >
            {parts}
          </BaseCombobox.Root>
        ) : (
          <BaseCombobox.Root
            {...shared}
            value={props.value}
            defaultValue={props.defaultValue}
            onValueChange={(next: string | null) => change?.(next)}
          >
            {parts}
          </BaseCombobox.Root>
        );
      }}
    </Field>
  );
}
