/**
 * What the small floating parts share beyond their surface: how they arrive
 * and how far they keep from the edge of the screen.
 */

/** Which edge of the trigger a popup stands on. `inline-start` and `inline-end` follow the reading direction. */
export type PopupSide = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";

/** Where along that edge it stands. */
export type PopupAlign = "start" | "center" | "end";

/** Space to the edge of the screen, in pixels. */
export const popupPadding = 12;

/** A popup grows the last 3 % out of its trigger, the way a pressed button shrinks. */
export const popupMove = [
  "origin-(--transform-origin) transition-[opacity,scale] duration-press ease-brand data-[instant]:transition-none",
  "motion-safe:data-[starting-style]:scale-[0.97] motion-safe:data-[starting-style]:opacity-0",
  "motion-safe:data-[ending-style]:scale-[0.97] motion-safe:data-[ending-style]:opacity-0",
].join(" ");
