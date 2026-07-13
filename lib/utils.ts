import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Merges class names using tailwind-merge and clsx.
 * This ensures that conflicting Tailwind CSS classes are resolved correctly.
 *
 * @param {...ClassValue[]} inputs - An array of class values (strings, objects, arrays) to merge.
 * @returns {string} The final merged class string.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
