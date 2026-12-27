import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "../lib/utils";

/**
 * A person as a circle: the picture, or the initials in 700 until it is
 * there and when it cannot be loaded. The name is the text for screen
 * readers; leave it to the words with `decorative` where the name stands
 * beside it.
 */

export type AvatarSize = "small" | "default" | "large";

export interface AvatarProps extends Omit<ComponentProps<"span">, "children"> {
  /** Who it is. The initials come from it. */
  name: string;
  /** The picture. */
  src?: string;
  /** 32, 44 or 72 px. */
  size?: AvatarSize;
  /** The name already stands beside it: nothing is said twice. */
  decorative?: boolean;
  /** Language for the capitals: `tr` turns i into İ. */
  locale?: string;
}

const sizes: Record<AvatarSize, string> = {
  small: "size-8 text-[13px]",
  default: "size-11 text-base",
  large: "size-18 text-2xl",
};

/** First letters of the first and the last word. */
function initials(name: string, locale?: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // by code point, so a letter outside the basic plane stays whole
  return picked.map((word) => [...word][0]).join("").toLocaleUpperCase(locale);
}

const circle = "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-line font-bold text-ink select-none";

export function Avatar({ name, src, size = "default", decorative = false, locale = "en", className, ...rest }: AvatarProps) {
  return (
    <BaseAvatar.Root
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
      className={cn(circle, sizes[size], className)}
      {...rest}
    >
      {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
      <BaseAvatar.Fallback>{initials(name, locale)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}

export interface AvatarGroupProps extends Omit<ComponentProps<"ul">, "children"> {
  /** The avatars, in order. */
  children: ReactElement<AvatarProps>[];
  /** How many are shown before the rest becomes a number. */
  max?: number;
  /** Size of the number, the same as the avatars. */
  size?: AvatarSize;
  /** The rest in words for screen readers. */
  moreLabel?: (count: number) => string;
}

export function AvatarGroup({
  children,
  max = 4,
  size = "default",
  moreLabel = (count) => `${count} more`,
  className,
  ...rest
}: AvatarGroupProps) {
  // a place for "+1" is a place for the one
  const shown = children.length > max + 1 ? children.slice(0, max) : children;
  const more = children.length - shown.length;
  const item = "flex rounded-full ring-3 ring-paper not-first:-ms-1.5";
  return (
    <ul role="list" className={cn("flex items-center", className)} {...rest}>
      {shown.map((avatar, index) => (
        <li key={avatar.key ?? index} className={cn(item, "relative")}>
          {avatar}
        </li>
      ))}
      {more > 0 && (
        <li className={cn(item, "relative")}>
          <span className={cn(circle, sizes[size], "bg-ink! text-paper!")}>
            <span aria-hidden="true">+{more}</span>
            <span className="sr-only">{moreLabel(more)}</span>
          </span>
        </li>
      )}
    </ul>
  );
}
