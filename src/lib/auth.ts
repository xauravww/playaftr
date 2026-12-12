import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { findUserSession, type UserSessionRow } from '@/lib/db';
import { effectiveRole, parsePermissions, type StaffRole } from '@/lib/rbac';

export const SESSION_COOKIE_NAME = 'playaftr_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type SessionUser = {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  role: StaffRole;
  permissions: string[];
  isOwner: boolean;
};

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') throw new Error('AUTH_SECRET is required in production.');
  return 'playaftr-dev-secret-change-in-production';
}

export function assertSessionConfigured() {
  getAuthSecret();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signSessionToken(user: UserSessionRow): string {
  const payload = {
    id: user.id,
    version: user.session_version,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): { id: string; version: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (typeof parsed.id !== 'string' || !Number.isInteger(parsed.exp) || parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    // Cookies from before session versioning are version zero.
    const version = parsed.version ?? 0;
    return Number.isInteger(version) && version >= 0 ? { id: parsed.id, version } : null;
  } catch {
    return null;
  }
}

function toSessionUser(row: UserSessionRow): SessionUser {
  const permissions = parsePermissions(row.permissions);
  const role = effectiveRole({ email: row.email, role: row.role as StaffRole, permissions });
  return {
    id: row.id,
    email: row.email,
    phone: row.phone,
    name: row.name,
    role,
    permissions,
    isOwner: role === 'owner',
  };
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.APP_ORIGIN?.startsWith('https://') ?? false,
    path: '/',
    maxAge,
  };
}

export function startSession(user: UserSessionRow, status = 200) {
  const response = NextResponse.json({ user: toSessionUser(user) }, { status });
  response.cookies.set(SESSION_COOKIE_NAME, signSessionToken(user), sessionCookieOptions(SESSION_TTL_SECONDS));
  return response;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = verifySessionToken(token);
  if (!session) return null;
  const user = await findUserSession(session.id);
  if (!user || user.session_version !== session.version || user.is_banned) return null;
  return toSessionUser(user);
}
