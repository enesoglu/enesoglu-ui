/**
 * enesoglu motion presets. System-owned: apps never edit these values.
 * Every value comes from the motion table in BRAND.md.
 *
 * One rule: what is fixed stays still; the dot and the changing part move.
 * Motion answers an action. With `prefers-reduced-motion` nothing moves,
 * colours still change.
 */

/** Default easing for in-page moves. */
export const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)" as const;

/** Easing for full-screen moves: the dot filling the screen, and back. */
export const easeWide = "cubic-bezier(0.6, 0, 0.2, 1)" as const;

/** The dot becomes the app shape: hover and focus on an address. */
export const dotBecomesShape = { duration: 220, easing: ease } as const;

/** The dot grows until its colour fills the screen: entering an app, and back. */
export const dotFillsScreen = { in: 520, out: 420, easing: easeWide } as const;

/** The theme dot spreads the new theme across the page. */
export const themeSpreads = { duration: 520, easing: easeWide } as const;

/** The ending changes, letters rise 18 ms apart. */
export const lettersRise = { stagger: 18, duration: 280, easing: ease } as const;

/** The dot hops: waiting, inside the button that was pressed. */
export const dotHops = { duration: 500 } as const;

/** Figures roll: a total changes. */
export const figuresRoll = { duration: 420, easing: ease } as const;

/** A row opens its space: an item is added. */
export const rowOpens = { duration: 280, easing: ease } as const;

/** A button shrinks to 0.97 when pressed. */
export const press = { scale: 0.97, duration: 120, easing: ease } as const;
