// lib/db.ts
// In-memory user store — mirrors backend/utils/db.js
// This is a module-level singleton; it persists across requests
// within a single server process (same behaviour as the Express version).
// Replace with a real database (e.g. Neon PostgreSQL via NEON_URL) when ready.

export interface User {
  id: string;
  email: string;
  password?: string;
  authProvider?: string;
  name?: string;
}

// Global singleton to survive Next.js hot-reloads in development
declare global {
  // eslint-disable-next-line no-var
  var __users: User[] | undefined;
}

export const users: User[] = globalThis.__users ?? (globalThis.__users = []);
