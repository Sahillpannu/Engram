// lib/utils.ts
// Shared utility functions — placeholder for future helpers.

/**
 * Returns true if a string is a valid email address.
 */
export function isValidEmail(email: string): boolean {
  return typeof email === 'string' && email.includes('@');
}
