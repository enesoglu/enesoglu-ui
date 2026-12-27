"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { Icon } from "../brand/icon";
import { cn } from "../lib/utils";

/**
 * One figure that matters: the words, the figure in 800 and how it changed.
 * `display` is the headline of a screen and as large as its place allows, one
 * per screen. When the figure changes, its digits roll to the new ones in
 * 420 ms; screen readers hear only the figure.
 *
 * There is no good or bad colour: an arrow and words say which way it went.
 */

export interface StatProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is counted. */
  label: ReactNode;
  /** The figure. `null` when there is none. */
  value: number | null;
  /** Writes the figure: money, a unit. Defaults to grouped digits, 1,284. */
  format?: (value: number) => string;
  /** Difference to before. Zero says that nothing changed. */
  change?: number;
  /** Puts the change into words; `amount` is its size, written by `format`. */
  changeText?: (change: number, amount: string) => ReactNode;
  /** `display` is the headline of a screen and fills its place. */
  size?: "default" | "display";
  /** Rolls the digits when the figure changes. */
  animate?: boolean;
  /** Holds the place of the figure until it is known. */
  loading?: boolean;
  /** Said while loading. */
  loadingLabel?: string;
  /** Written when `value` is `null`. */
  missing?: string;
}

const plain = (value: number) => value.toLocaleString("en");

const inWords = (change: number, amount: string) =>
  change === 0 ? "No change" : `${amount} ${change > 0 ? "more" : "less"}`;

const digits = "0123456789";

/** Each digit is a strip of ten that slides, in the width of the digit it shows. */
function RollingFigure({ text }: { text: string }) {
  const characters = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex whitespace-pre select-none">
        {characters.map((character, index) => {
          // counted from the end, so units stay units when the figure gets longer
          const place = characters.length - index;
          const digit = digits.indexOf(character);
          return digit < 0 ? (
            <span key={`sign-${place}`}>{character}</span>
          ) : (
            <span key={place} className="relative overflow-y-clip">
              <span className="invisible">{character}</span>
              <span
                data-digit={character}
                className="absolute inset-x-0 top-0 flex flex-col items-center motion-safe:transition-transform motion-safe:duration-figures motion-safe:ease-brand"
                style={{ transform: `translateY(-${digit * 10}%)` }}
              >
                {[...digits].map((other) => (
                  <span key={other}>{other}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}

export function Stat({
  label,
  value,
  format = plain,
  change,
  changeText = inWords,
  size = "default",
  animate = true,
  loading = false,
  loadingLabel = "Loading",
  missing = "–",
  className,
  ...rest
}: StatProps) {
  const labelId = useId();
  const text = value === null ? missing : format(value);
  const display = size === "display";
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-busy={loading || undefined}
      className={cn("min-w-0", display && "@container", className)}
      {...rest}
    >
      <p id={labelId} className={cn("font-medium text-quiet", display ? "text-base @lg:text-lg" : "text-base")}>
        {label}
      </p>
      <p
        className={cn(
          "font-extrabold tracking-[-0.03em]",
          display ? "mt-1 leading-[1.1]" : "mt-0.5 text-[2.5rem]/[1.15]",
          value === null && !loading && "text-quiet",
        )}
        // about 0.6 em a character: a long amount gets smaller before it breaks
        style={display ? { fontSize: `clamp(2rem, ${(180 / Math.max(text.length, 5)).toFixed(1)}cqi, 6.5rem)` } : undefined}
      >
        {loading ? (
          <>
            <span className="sr-only">{loadingLabel}</span>
            {/* a figure wide, in a line as high as the figure */}
            <span aria-hidden="true" className="inline-block h-[0.7em] w-[4.5ch] rounded-item bg-line" />
          </>
        ) : animate && value !== null ? (
          <RollingFigure text={text} />
        ) : (
          text
        )}
      </p>
      {change !== undefined && !loading && (
        <p className="mt-1 flex items-center gap-1.5 text-base/5 text-quiet">
          <Icon name={change === 0 ? "minus" : change > 0 ? "arrow-up" : "arrow-down"} size={16} className="text-ink" />
          <span>{changeText(change, format(Math.abs(change)))}</span>
        </p>
      )}
    </div>
  );
}
