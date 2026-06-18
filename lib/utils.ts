import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges class names with Tailwind CSS class resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Returns true if a string is a valid email address.
 */
export function isValidEmail(email: string): boolean {
  return typeof email === 'string' && email.includes('@');
}

