/**
 * Helper utilities for detecting hover states and device characteristics
 * of the custom kinematic cursor.
 */

/**
 * Checks if the user is on a touch device.
 */
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(pointer: coarse)').matches;
}

/**
 * Highly optimized check to see if the element is clickable.
 * Avoids getComputedStyle to prevent layout reflow thrashing.
 */
export function checkClickable(target: HTMLElement | null): boolean {
  if (!target) return false;
  return !!target.closest('a, button, input, select, textarea, [role="button"], .cursor-pointer, [onclick]');
}

/**
 * Highly optimized check to see if the element is text to be hovered.
 */
export function checkHoveringText(target: HTMLElement | null, isClickable: boolean): boolean {
  if (!target || isClickable) return false;
  return !!target.closest('p, h1, h2, h3, h4, h5, h6, span, label, li, blockquote, code, pre');
}
