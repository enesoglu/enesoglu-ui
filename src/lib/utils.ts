import { clsx, type ClassValue } from "clsx";

/**
 * Joins class names. It does not merge conflicting Tailwind classes: which of
 * two wins is decided by the stylesheet, not by the order here.
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
