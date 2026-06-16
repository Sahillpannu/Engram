// lib/auth.ts
// Auth service — fully migrated to Neon Postgres via Drizzle ORM.
// JWT structure and token generation are unchanged.

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from './db';
import { users } from './schema';

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_super_secret_key_for_hackathon';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface AuthResult {
  success: boolean;
  token: string;
  user: { id: string; email: string; name?: string };
}

export interface JwtPayload {
  id: string;
  email: string;
  name?: string;
  iat?: number;
  exp?: number;
}

// ─────────────────────────────────────────────
// signup
// ─────────────────────────────────────────────

export async function signup(email: string, password: string, name?: string): Promise<AuthResult> {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  console.log(`[AUTH] Creating user in Neon: email=${email}`);

  // Check for existing user
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    throw new Error('User already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const inserted = await db
    .insert(users)
    .values({
      email,
      passwordHash,
      name: name ?? null,
      authProvider: 'credentials',
    })
    .returning();

  const newUser = inserted[0];
  console.log(`[AUTH] User created successfully: id=${newUser.id}`);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, name: newUser.name ?? undefined },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    success: true,
    token,
    user: { id: newUser.id, email: newUser.email, name: newUser.name ?? undefined },
  };
}

// ─────────────────────────────────────────────
// login
// ─────────────────────────────────────────────

export async function login(email: string, password: string): Promise<AuthResult> {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  console.log(`[AUTH] Login attempt: email=${email}`);

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];

  if (!user || !user.passwordHash) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  console.log(`[AUTH] User loaded from Neon: id=${user.id}`);

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name ?? undefined },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    success: true,
    token,
    user: { id: user.id, email: user.email, name: user.name ?? undefined },
  };
}

// ─────────────────────────────────────────────
// googleLogin — validates Google access token via userinfo endpoint
// ─────────────────────────────────────────────

export async function googleLogin(accessToken: string): Promise<AuthResult> {
  if (!accessToken) {
    throw new Error('Google token is required');
  }

  // Fetch user info using the access token
  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!userInfoRes.ok) {
    throw new Error('Failed to fetch user info from Google');
  }

  const payload = await userInfoRes.json();
  const email: string = payload.email;
  const name: string = payload.name;

  if (!email) {
    throw new Error('Google account does not have an email');
  }

  // Check if user already exists
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  let user = rows[0];

  if (!user) {
    // Create new Google user
    console.log(`[AUTH] Google user not found — creating in Neon: email=${email}`);
    const inserted = await db
      .insert(users)
      .values({
        email,
        name: name ?? null,
        authProvider: 'google',
        passwordHash: null,
      })
      .returning();
    user = inserted[0];
  } else {
    // Optionally backfill name if missing
    if (name && !user.name) {
      await db
        .update(users)
        .set({ name })
        .where(eq(users.id, user.id));
      user = { ...user, name };
    }
  }

  console.log(`[AUTH] Google user found/created in Neon: email=${user.email}`);

  const jwtToken = jwt.sign(
    { id: user.id, email: user.email, name: user.name ?? undefined },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    success: true,
    token: jwtToken,
    user: { id: user.id, email: user.email, name: user.name ?? undefined },
  };
}

// ─────────────────────────────────────────────
// forgotPassword — stub (logs + returns success)
// ─────────────────────────────────────────────

export function forgotPassword(email: string): { success: boolean; message: string } {
  if (!email) {
    throw new Error('Email is required');
  }

  console.log(`Password reset requested for: ${email}`);

  return {
    success: true,
    message: 'If an account exists with that email, a reset link has been sent.',
  };
}

// ─────────────────────────────────────────────
// verifyJwt — used by protected API routes
// ─────────────────────────────────────────────

export function verifyJwt(token: string): JwtPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    throw new Error('Invalid or expired token');
  }
}

// ─────────────────────────────────────────────
// extractBearerToken — parses Authorization header
// ─────────────────────────────────────────────

export function extractBearerToken(authHeader: string | null): string {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided');
  }
  return authHeader.split(' ')[1];
}
