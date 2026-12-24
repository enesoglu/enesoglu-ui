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
function Mark({
  index,
  current,
  error,
  className,
}: {
  index: number;
  current: number;
  error?: ReactNode;
  className?: string;
}) {
  const box = cn("flex h-8 min-w-8 shrink-0 items-center justify-center text-lg/5", className);
  if (error !== undefined) {
    return (
      <span className={box}>
        <Icon name="alert" size={20} className="text-error" />
      </span>
    );
  }
  if (index < current) {
    return (
      <span className={cn(box, "text-ink")}>
        <Icon name="check" size={20} />
      </span>
    );
  }
  if (index === current) {
    return (
      <span className={cn(box, "gap-1.5 font-bold text-ink")}>
        <Dot />
        {index + 1}
      </span>
    );
  }
  return <span className={cn(box, "font-medium text-quiet")}>{index + 1}</span>;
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
      className={cn("flex flex-col", !vertical && "sm:flex-row sm:items-center", className)}
      {...rest}
    >
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li
            key={index}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "grid grid-cols-[2.5rem_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-3",
              !last && "min-h-18",
              !vertical && "sm:flex sm:items-center sm:gap-2",
              !vertical && !last && "sm:min-h-0",
            )}
          >
            <Mark
              index={index}
              current={current}
              error={step.error}
              className="col-start-1 row-start-1 justify-self-center"
            />
            <span
              className={cn(
                "col-start-2 row-span-2 min-w-0 break-words pt-1.5 text-base/5",
                !vertical && "sm:pt-0",
                !last && (vertical ? "pb-6" : "pb-6 sm:pb-0"),
              )}
            >
              <span className={index === current ? "font-bold text-ink" : "font-medium text-quiet"}>
                {step.label}
              </span>
              {step.error && <span className="ms-2 text-error">{step.error}</span>}
            </span>
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "col-start-1 row-start-2 my-2 w-px justify-self-center self-stretch bg-line",
                  !vertical && "sm:mx-3 sm:my-0 sm:h-px sm:w-auto sm:min-w-6 sm:flex-1 sm:self-center",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
