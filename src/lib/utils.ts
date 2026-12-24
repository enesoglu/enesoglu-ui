import { clsx, type ClassValue } from "clsx";

/** Joins class names; later arguments win over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
