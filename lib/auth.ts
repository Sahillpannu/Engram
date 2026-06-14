// lib/auth.ts
// Auth service — TypeScript port of:
//   backend/controllers/authController.js
//   backend/middleware/authMiddleware.js
//
// All business logic lives here. API route handlers call these functions.

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users, type User } from './db';

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_super_secret_key_for_hackathon';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface AuthResult {
  success: boolean;
  token: string;
  user: { id: string; email: string };
}

export interface JwtPayload {
  id: string;
  email: string;
  iat?: number;
  exp?: number;
}

// ─────────────────────────────────────────────
// signup
// ─────────────────────────────────────────────

export async function signup(email: string, password: string): Promise<AuthResult> {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser: User = {
    id: Date.now().toString(),
    email,
    password: hashedPassword,
  };

  users.push(newUser);

  const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, {
    expiresIn: '24h',
  });

  return { success: true, token, user: { id: newUser.id, email: newUser.email } };
}

// ─────────────────────────────────────────────
// login
// ─────────────────────────────────────────────

export async function login(email: string, password: string): Promise<AuthResult> {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const user = users.find((u) => u.email === email);
  if (!user || !user.password) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: '24h',
  });

  return { success: true, token, user: { id: user.id, email: user.email } };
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

  if (!email) {
    throw new Error('Google account does not have an email');
  }

  let user = users.find((u) => u.email === email);
  if (!user) {
    user = {
      id: Date.now().toString(),
      email,
      authProvider: 'google',
    };
    users.push(user);
  }

  const jwtToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: '24h',
  });

  return { success: true, token: jwtToken, user: { id: user.id, email: user.email } };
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
