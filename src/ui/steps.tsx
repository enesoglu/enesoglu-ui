import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";
import { Dot } from "./dot";

/**
 * The way through a task, one step at a time: a number for what waits, the
 * dot and bold ink for the step it is on, a check for what is done, and the
 * error icon with a word in the error colour for what failed. Steps are
 * joined by 1 px lines.
 */

export interface StepItem {
  /** The words of the step. */
  label: ReactNode;
  /** What went wrong, drawn in the error colour beside the words with the error icon as the mark. */
  error?: ReactNode;
}

export interface StepsProps extends Omit<ComponentProps<"ol">, "children"> {
  /** The steps, in the order they are walked. */
  steps: StepItem[];
  /** The position of the step it is on, counted from zero. */
  current: number;
  /** The steps in a row, or in a column for a long task. */
  orientation?: "horizontal" | "vertical";
}

/** The mark of one step: its number, the dot on the current one, a check on a done one. */
function Mark({ index, current, error }: { index: number; current: number; error?: ReactNode }) {
  const box = "grid size-8 shrink-0 place-items-center text-lg/5 font-bold text-ink";
  if (error !== undefined) return <span className={box}><Icon name="alert" size={20} className="text-error" /></span>;
  if (index < current) return <span className={box}><Icon name="check" size={20} /></span>;
  if (index === current)
    return (
      <span className={cn(box, "flex items-center gap-1.5")}>
        <Dot />
        {index + 1}
      </span>
    );
  return <span className={box}>{index + 1}</span>;
}

export function Steps({
  steps,
  current,
  orientation = "horizontal",
  className,
  ...rest
}: StepsProps) {
  const vertical = orientation === "vertical";
  return (
    <ol
      role="list"
      className={cn(vertical ? "flex flex-col" : "flex flex-wrap items-center", className)}
      {...rest}
    >
      {steps.map((step, index) => (
        <li
          key={index}
          aria-current={index === current ? "step" : undefined}
          className={cn("flex gap-2", vertical ? "gap-x-4" : "items-center")}
        >
          {vertical ? (
            <>
              <span className="flex flex-col items-center">
                <Mark index={index} current={current} error={step.error} />
                {index < steps.length - 1 && <span className="my-2 w-px flex-1 bg-line" />}
              </span>
              <span className={cn("min-w-0 break-words pb-7 text-base/5", index < steps.length - 1 && "pt-1")}>
                <span className={cn(index === current ? "font-bold text-ink" : "font-medium text-quiet")}>
                  {step.label}
                </span>
                {step.error && <span className="ms-2 text-error">{step.error}</span>}
              </span>
            </>
          ) : (
            <>
              <Mark index={index} current={current} error={step.error} />
              <span className="min-w-0 break-words text-base/5">
                <span className={cn(index === current ? "font-bold text-ink" : "font-medium text-quiet")}>
                  {step.label}
                </span>
                {step.error && <span className="ms-2 text-error">{step.error}</span>}
              </span>
              {index < steps.length - 1 && <span className="mx-3 h-px min-w-6 flex-1 bg-line" />}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
