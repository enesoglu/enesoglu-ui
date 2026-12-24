import { Collapsible } from "@base-ui/react/collapsible";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { focusRing } from "../lib/styles";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * One setting as a row: its name at the left and what it is set to beside
 * it. With children the row opens in 280 ms and shows them, the plus turns
 * into a minus. Without children the row stands still, and `value` can be the
 * control itself, such as a switch.
 *
 * Put the rows in `SettingRows`, which draws the lines.
 */

export type SettingRowsProps = ComponentProps<"div">;

export function SettingRows({ className, ...rest }: SettingRowsProps) {
  return <div className={cn("divide-y divide-line border-y border-line", className)} {...rest} />;
}

export interface SettingRowProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  /** Name of the setting, 700. */
  label: ReactNode;
  /** A quiet line under the name. */
  description?: ReactNode;
  /** What it is set to, or the control itself in a row that does not open. */
  value?: ReactNode;
  /** What changes the setting. Makes the row open. */
  children?: ReactNode;
  /** Open or closed, held by the app. */
  open?: boolean;
  /** Open at the start. */
  defaultOpen?: boolean;
  /** Called when the row opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The change is on its way: the dot hops before the value. */
  saving?: boolean;
  /** Said and shown while saving. */
  savingLabel?: string;
  /** What went wrong. */
  error?: ReactNode;
  /** Dims the row and keeps it closed. */
  disabled?: boolean;
}

export function SettingRow({
  label,
  description,
  value,
  children,
  open,
  defaultOpen,
  onOpenChange,
  saving = false,
  savingLabel = "Saving",
  error,
  disabled = false,
  className,
  ...rest
}: SettingRowProps) {
  const id = useId();
  const opens = children !== undefined && children !== null && children !== false;
  // spans, because the whole row is a button when it opens
  const words = (
    <span className="min-w-0 @lg:w-[min(20rem,45%)] @lg:shrink-0">
      <span id={`${id}-label`} className="block text-lg/6 font-bold break-words">
        {label}
      </span>
      {description && (
        <span id={`${id}-description`} className="mt-0.5 block text-[15px]/5 font-normal break-words text-quiet">
          {description}
        </span>
      )}
    </span>
  );
  const now = (
    <span id={`${id}-value`} className={cn("min-w-0 flex-1 text-base/6 font-normal break-words", opens ? "text-quiet" : "text-ink")}>
      {saving ? (
        <span className="inline-flex items-center gap-2.5 text-quiet">
          <Dot size={8} hop />
          {savingLabel}
        </span>
      ) : (
        value
      )}
    </span>
  );
  const layout = "flex min-h-17 w-full items-center gap-4 py-3 text-start text-ink";
  const pair = "flex min-w-0 flex-1 flex-col gap-x-6 gap-y-1 @lg:flex-row @lg:items-center";
  return (
    <Collapsible.Root
      open={opens ? open : false}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      disabled={disabled}
      aria-busy={saving || undefined}
      className={cn("@container", disabled && "opacity-40", className)}
      {...rest}
    >
      {opens ? (
        <Collapsible.Trigger
          aria-labelledby={`${id}-label`}
          aria-describedby={cn(description && `${id}-description`, `${id}-value`, error && `${id}-error`)}
          className={cn(layout, "group/setting cursor-pointer rounded-control data-[disabled]:cursor-not-allowed", focusRing)}
        >
          <span className={pair}>
            {words}
            {now}
          </span>
          <Icon name="plus" size={20} className="group-data-[panel-open]/setting:hidden" />
          <Icon name="minus" size={20} className="hidden group-data-[panel-open]/setting:block" />
        </Collapsible.Trigger>
      ) : (
        <div role="group" aria-labelledby={`${id}-label`} className={layout}>
          <span className={pair}>
            {words}
            {now}
          </span>
        </div>
      )}
      <p role="status" className="sr-only">
        {saving ? savingLabel : ""}
      </p>
      <div id={`${id}-error`} role="alert">
        {error && (
          <p className="flex items-start gap-2 pb-4 text-base/5 text-error">
            <Icon name="alert" size={18} />
            {error}
          </p>
        )}
      </div>
      {opens && (
        <Collapsible.Panel
          className={cn(
            "h-(--collapsible-panel-height) transition-[height] duration-row ease-brand motion-reduce:transition-none",
            // clipped only while it moves, so that focus rings and lists of the editor stay whole
            "data-[starting-style]:h-0 data-[starting-style]:overflow-hidden data-[ending-style]:h-0 data-[ending-style]:overflow-hidden",
          )}
        >
          <div className="pt-1 pb-6">{children}</div>
        </Collapsible.Panel>
      )}
    </Collapsible.Root>
  );
}
