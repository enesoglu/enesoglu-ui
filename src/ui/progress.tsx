import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "../lib/utils";

/**
 * Progress as enesoglu draws it: an 8 px bar, the track a `line`, the fill
 * the app colour. The value is spoken to screen readers by Base UI.
 */

export interface ProgressProps {
  /** How much is done, 0 to 100. */
  value: number;
  /** Name of the bar for screen readers: what is filling. */
  "aria-label"?: string;
  className?: string;
}

export function Progress({ value, className, ...rest }: ProgressProps) {
  return (
    <BaseProgress.Root
      value={value}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-line", className)}
      {...rest}
    >
      <BaseProgress.Track className="h-full">
        <BaseProgress.Indicator className="h-full rounded-full bg-accent-text" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
