"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Icon, type IconName } from "../brand/icon";
import { listItem, windowBackdrop, windowSurface, windowViewport } from "../lib/styles";
import { cn } from "../lib/utils";
import { CloseButton } from "./close-button";
import { Dot } from "./dot";

/**
 * Everything the app can do, behind one field: Ctrl K or ⌘ K opens it, a few
 * letters find it, Enter does it. A window of 640 px near the top of the
 * screen, so that the list grows down and the field stays where it is. The
 * field is 18 px without a box; its cursor is the one coloured thing. Every
 * word that is typed has to occur in the label or the keywords.
 */

export interface Command {
  /** What happens or where it goes: "Add receipt", "Settings". Unique in the list. */
  label: string;
  /** Quiet words under the label. */
  description?: string;
  /** Other words that find it, such as "new upload photo". */
  keywords?: string;
  /** Icon before the words, 20 px. */
  icon?: IconName;
  /** Keys that do the same without the menu. It only shows them. */
  shortcut?: ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** Called when it is picked, after the menu has closed. */
  onSelect?: () => void;
  /** Dimmed; the arrow keys still find it. */
  disabled?: boolean;
  /** Set it when two rows share a label. */
  id?: string;
}

export interface CommandGroup {
  /** Quiet words above the group. */
  label?: string;
  items: Command[];
}

export interface CommandMenuProps {
  /** The commands, most used first. */
  groups: CommandGroup[];
  /** A visible button that opens it too. On a phone there is no other way. */
  trigger?: ReactElement;
  /** The letter that opens it together with Ctrl or ⌘; `null` for none. */
  hotkey?: string | null;
  /** Name of the window and its field. */
  label?: string;
  /** Words in the empty field. */
  placeholder?: string;
  /** Shown when nothing matches, or a function that makes it from what was typed. */
  emptyLabel?: ReactNode | ((query: string) => ReactNode);
  /** How many were found, for screen readers. */
  resultsLabel?: (count: number) => string;
  /** Shows that more is being searched for. */
  loading?: boolean;
  /** Words beside the hopping dot while `loading`. */
  loadingLabel?: string;
  /** Called with what is typed, to search on a server, and with "" when the menu closes on typed words. */
  onQueryChange?: (query: string) => void;
  /** `false` when `groups` already are the results of the search. */
  filter?: boolean;
  /** Language for comparing letters, such as "tr"; that of the browser without it. */
  locale?: string;
  /** Name of the cross. */
  closeLabel?: string;
  /** Open state, controlled. */
  open?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** App colour of the window, which is mounted outside the page's `data-app`. */
  "data-app"?: string;
  className?: string;
}

const quiet = "text-sm text-quiet group-data-[highlighted]:text-ink";

function Row({ command, marks, onPick }: { command: Command; marks: boolean; onPick: () => void }) {
  return (
    <Autocomplete.Item
      value={command}
      disabled={command.disabled}
      onClick={onPick}
      render={command.href !== undefined && !command.disabled ? <a href={command.href} /> : undefined}
      className={cn(listItem, "gap-3")}
    >
      {marks && (
        <span className="grid size-5 shrink-0 place-items-center">
          {command.icon && <Icon name={command.icon} size={20} />}
        </span>
      )}
      <span className="min-w-0 flex-1 break-words">
        {command.label}
        {command.description && <span className={cn("block", quiet)}>{command.description}</span>}
      </span>
      {command.shortcut && <span className={cn("shrink-0", quiet)}>{command.shortcut}</span>}
    </Autocomplete.Item>
  );
}

/** Says how many were found. It is a part of its own because it reads the list of the root. */
function Count({ words }: { words: (count: number) => string }) {
  const groups = Autocomplete.useFilteredItems<CommandGroup>();
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  return count > 0 && words(count);
}

type PanelProps = Required<
  Pick<CommandMenuProps, "groups" | "label" | "placeholder" | "emptyLabel" | "resultsLabel" | "loadingLabel" | "closeLabel">
> &
  Pick<CommandMenuProps, "loading" | "onQueryChange" | "filter" | "locale"> & {
    onPick: (command: Command) => void;
  };

/** Mounted with the window, so every opening starts with an empty field. */
function Panel({
  groups,
  label,
  placeholder,
  emptyLabel,
  resultsLabel,
  loading,
  loadingLabel,
  onQueryChange,
  filter,
  locale,
  closeLabel,
  onPick,
}: PanelProps) {
  const [query, setQuery] = useState("");
  const { contains } = Autocomplete.useFilter({ locale });
  // however it was closed, the words go with the window, and so do their results
  const onGone = useEffectEvent(() => {
    if (query) onQueryChange?.("");
  });
  useEffect(() => () => onGone(), []);
  const marks = groups.some((group) => group.items.some((item) => item.icon));
  return (
    <Autocomplete.Root
      inline
      open
      items={groups}
      mode={filter === false ? "none" : "list"}
      filter={(command: Command, typed: string) =>
        typed
          .trim()
          .split(/\s+/)
          .every((word) => contains(`${command.label} ${command.keywords ?? ""}`, word))
      }
      itemToStringValue={(command: Command) => command.label}
      autoHighlight="always"
      keepHighlight
      value={query}
      onValueChange={(next, { reason }) => {
        // picking a row would write its label into the field
        if (reason === "item-press") return;
        setQuery(next);
        onQueryChange?.(next);
      }}
    >
      <div className="flex items-center gap-3 border-b border-line py-2.5 ps-6 pe-2.5">
        <Icon name="search" size={20} className="text-quiet" />
        <Autocomplete.Input
          aria-label={label}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="go"
          className="h-target min-w-0 flex-1 bg-transparent text-lg text-ink caret-accent outline-none placeholder:text-quiet"
        />
        <BaseDialog.Close render={<CloseButton aria-label={closeLabel} />} />
      </div>
      <Autocomplete.Status className="sr-only">
        {loading ? loadingLabel : query && <Count words={resultsLabel} />}
      </Autocomplete.Status>
      <Autocomplete.List
        aria-label={label}
        className="max-h-[min(27rem,60dvh)] scroll-py-2 overflow-y-auto overscroll-contain p-2 empty:hidden"
      >
        {(group: CommandGroup, index: number) => (
          <Autocomplete.Group key={group.label ?? index} items={group.items} className="[&+&]:mt-2">
            {group.label && (
              <Autocomplete.GroupLabel className="px-4 pt-2 pb-1 text-sm text-quiet">{group.label}</Autocomplete.GroupLabel>
            )}
            <Autocomplete.Collection>
              {(command: Command) => (
                <Row key={command.id ?? command.label} command={command} marks={marks} onPick={() => onPick(command)} />
              )}
            </Autocomplete.Collection>
          </Autocomplete.Group>
        )}
      </Autocomplete.List>
      <Autocomplete.Empty className="text-base text-quiet not-empty:px-6 not-empty:py-8">
        {!loading && (typeof emptyLabel === "function" ? emptyLabel(query) : emptyLabel)}
      </Autocomplete.Empty>
      {loading && (
        <p aria-hidden="true" className="flex items-center gap-3 border-t border-line px-6 py-4 text-base text-quiet first:border-t-0">
          <Dot size={8} hop />
          {loadingLabel}
        </p>
      )}
    </Autocomplete.Root>
  );
}

export function CommandMenu({
  trigger,
  hotkey = "k",
  label = "Search and commands",
  placeholder = "Search",
  emptyLabel = "Nothing found.",
  resultsLabel = (count) => `${count} found`,
  loadingLabel = "Searching",
  closeLabel = "Close",
  open: controlled,
  onOpenChange,
  className,
  "data-app": app,
  ...panel
}: CommandMenuProps) {
  const [inner, setInner] = useState(false);
  const open = controlled ?? inner;
  const popup = useRef<HTMLDivElement>(null);
  const change = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== hotkey?.toLowerCase() || !(event.ctrlKey || event.metaKey)) return;
    if (event.altKey || event.shiftKey || event.repeat || event.defaultPrevented) return;
    event.preventDefault();
    change(!open);
  });
  // the key is bound before the page is first painted, so a press that comes at
  // once is not lost: a listener of the effects after the paint hears it too late
  useLayoutEffect(() => {
    if (!hotkey) return;
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hotkey]);

  return (
    <BaseDialog.Root open={open} onOpenChange={change}>
      {trigger !== undefined && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={windowBackdrop} />
        <BaseDialog.Viewport
          className={cn(windowViewport, "grid items-start justify-items-center p-4 sm:pt-[12vh]")}
        >
          <BaseDialog.Popup
            ref={popup}
            data-app={app}
            aria-label={label}
            // also by touch: who opens it wants to type
            initialFocus={() => popup.current?.querySelector("input") ?? true}
            className={cn(windowSurface, "max-w-160 overflow-hidden p-0!", className)}
          >
            <Panel
              {...{ label, placeholder, emptyLabel, resultsLabel, loadingLabel, closeLabel }}
              {...panel}
              onPick={(command) => {
                change(false);
                command.onSelect?.();
              }}
            />
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
