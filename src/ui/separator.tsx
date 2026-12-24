import { cn } from "../lib/utils";

/**
 * The 1 px `line` that divides groups: under a section of rows, or between
 * two things side by side. With `label` the words sit above the line, naming
 * the group under them, the way a sidebar names its groups.
 */

export interface SeparatorProps {
  /** Which way the line runs. */
  orientation?: "horizontal" | "vertical";
  /** Names the group the line divides: quiet small words above a horizontal line. */
  label?: string;
  /** Classes for the outer element. */
  className?: string;
}

export function Separator({ orientation = "horizontal", label, className }: SeparatorProps) {
  if (orientation === "vertical") {
    if (!label) return <div role="separator" aria-orientation="vertical" className={cn("w-px self-stretch bg-line", className)} />;
    return (
      <div role="separator" aria-orientation="vertical" aria-label={label} className={cn("flex flex-col items-start gap-2 self-stretch", className)}>
        <p className="text-sm font-medium text-quiet">{label}</p>
        <div className="w-px flex-1 bg-line" />
      </div>
    );
  }
  if (!label) return <hr className={cn("h-px w-full border-0 bg-line", className)} />;
  return (
    <div role="separator" aria-label={label} className={cn("border-b border-line pb-2", className)}>
      <p className="text-sm font-medium text-quiet">{label}</p>
    </div>
  );
}
