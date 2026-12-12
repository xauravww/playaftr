import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, signSessionToken, verifySessionToken } from '@/lib/auth';
import { findUserSession } from '@/lib/db';
import { ensurePlatformSchema } from '@/lib/platform-db';

const IMPERSONATOR_COOKIE = 'playaftr_impersonator';
const SESSION_COOKIE = 'playaftr_session';

function getRequestMeta(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : (req.headers.get('x-real-ip') || 'unknown');
  const userAgent = req.headers.get('user-agent') || 'unknown';
  return { ip, userAgent };
}

function isOwner(user: { role: string; email: string } | null): boolean {
  if (!user || user.role !== 'admin') return false;
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  return !ownerEmail || user.email.toLowerCase() === ownerEmail;
}

export async function GET() {
  const actor = await getSessionUser();
  if (!isOwner(actor)) {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }
  const pool = await ensurePlatformSchema();
  const res = await pool.query(
    `SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 100`,
  );
  return NextResponse.json({ users: res.rows });
}

export async function POST(req: NextRequest) {
  const actor = await getSessionUser();
  if (!isOwner(actor) || !actor) {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const targetUserId = typeof body?.targetUserId === 'string' ? body.targetUserId.trim() : '';
  if (!targetUserId) {
    return NextResponse.json({ error: 'Target user ID is required.' }, { status: 400 });
  }
  if (targetUserId === actor.id) {
    return NextResponse.json({ error: 'You are already signed in as this user.' }, { status: 400 });
  }

  const target = await findUserSession(targetUserId);
  if (!target) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  const currentSessionToken = req.cookies.get(SESSION_COOKIE)?.value;
  if (!currentSessionToken) {
    return NextResponse.json({ error: 'Missing active session.' }, { status: 401 });
  }

  const pool = await ensurePlatformSchema();
  const { ip, userAgent } = getRequestMeta(req);
  await pool.query(
    `INSERT INTO staff_logs (id, staff_id, staff_name, action, details, ip_address, user_agent, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      `slog_${Date.now().toString(36)}`,
      actor.id,
      actor.name,
      'impersonate_start',
      `Started impersonating ${target.name} (${target.email})`,
      ip,
      userAgent,
      new Date().toISOString(),
    ],
  );

  const res = NextResponse.json({ ok: true, target: { id: target.id, name: target.name, email: target.email } });
  const cookieOpts = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 4,
  };
  res.cookies.set(IMPERSONATOR_COOKIE, currentSessionToken, cookieOpts);
  res.cookies.set(SESSION_COOKIE, signSessionToken(target), cookieOpts);
  return res;
}

export async function DELETE(req: NextRequest) {
  const impersonatorToken = req.cookies.get(IMPERSONATOR_COOKIE)?.value;
  if (!impersonatorToken) {
    return NextResponse.json({ error: 'No active impersonation session.' }, { status: 400 });
  }

  const ownerSession = verifySessionToken(impersonatorToken);
  if (!ownerSession) {
    const res = NextResponse.json({ error: 'Impersonation session expired.' }, { status: 401 });
    res.cookies.delete(IMPERSONATOR_COOKIE);
    return res;
  }

  const owner = await findUserSession(ownerSession.id);
  const currentTarget = await getSessionUser();
  if (owner) {
    const pool = await ensurePlatformSchema();
    const { ip, userAgent } = getRequestMeta(req);
    await pool.query(
      `INSERT INTO staff_logs (id, staff_id, staff_name, action, details, ip_address, user_agent, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        `slog_${Date.now().toString(36)}`,
        owner.id,
        owner.name,
        'impersonate_end',
        currentTarget
          ? `Ended impersonation of ${currentTarget.name} (${currentTarget.email})`
          : 'Ended impersonation session',
        ip,
        userAgent,
        new Date().toISOString(),
      ],
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, impersonatorToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  res.cookies.delete(IMPERSONATOR_COOKIE);
  return res;
}
