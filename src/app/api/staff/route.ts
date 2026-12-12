import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, hashPassword } from '@/lib/auth';
import { hasPermission, isOwner } from '@/lib/rbac';
import { createUser, findUserByEmail } from '@/lib/db';
import { ensurePlatformSchema } from '@/lib/platform-db';

const SECTIONS = ['bookings', 'stations', 'games', 'menu', 'operations', 'pricing', 'wallet', 'staff', 'banner'] as const;
const ACTIONS = ['view', 'create', 'edit', 'delete'] as const;

function cleanPermissions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Set<string>();
  for (const section of SECTIONS) {
    allowed.add(section);
    for (const action of ACTIONS) allowed.add(`${section}:${action}`);
  }
  return [...new Set(value.filter((item): item is string => typeof item === 'string' && allowed.has(item)))];
}

function getRequestMeta(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : (req.headers.get('x-real-ip') || 'unknown');
  const userAgent = req.headers.get('user-agent') || 'unknown';
  return { ip, userAgent };
}

async function logStaffAction(req: NextRequest, user: { id: string; name: string }, action: string, details: string) {
  const pool = await ensurePlatformSchema();
  const { ip, userAgent } = getRequestMeta(req);
  await pool.query(
    `INSERT INTO staff_logs (id, staff_id, staff_name, action, details, ip_address, user_agent, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [`slog_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, user.id, user.name, action, details, ip, userAgent, new Date().toISOString()],
  );
}

export async function GET() {
  const user = await getSessionUser();
  if (!hasPermission(user, 'staff:view')) {
    return NextResponse.json({ error: 'Staff management access required.' }, { status: 403 });
  }
  const pool = await ensurePlatformSchema();
  const [staffRes, logsRes] = await Promise.all([
    pool.query(
      `SELECT id, email, name, role, permissions, is_banned, created_at FROM users WHERE role IN ('admin', 'owner') ORDER BY created_at DESC`,
    ),
    pool.query(
      `SELECT l.*, u.email AS staff_email FROM staff_logs l LEFT JOIN users u ON u.id = l.staff_id ORDER BY l.created_at DESC LIMIT 100`,
    ),
  ]);
  return NextResponse.json({ staff: staffRes.rows, logs: logsRes.rows });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !isOwner(user)) {
    return NextResponse.json({ error: 'Owner access required to add staff.' }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');
  const permissions = cleanPermissions(body?.permissions);

  if (!name || !email.includes('@') || password.length < 6) {
    return NextResponse.json({ error: 'Name, valid email, and password (6+ chars) required.' }, { status: 400 });
  }
  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: 'Email already exists.' }, { status: 409 });
  }

  const created = await createUser({
    email,
    name,
    passwordHash: hashPassword(password),
    role: 'admin',
  });
  const pool = await ensurePlatformSchema();
  await pool.query('UPDATE users SET permissions = $1 WHERE id = $2', [JSON.stringify(permissions), created.id]);
  await logStaffAction(req, user, 'create_staff', `Created staff ${email} with permissions: ${permissions.join(', ') || 'none'}`);
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !isOwner(user)) {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const targetId = typeof body?.id === 'string' ? body.id.trim() : '';
  if (!targetId) return NextResponse.json({ error: 'Missing account id.' }, { status: 400 });
  if (targetId === user.id && (body?.removeStaff === true || body?.isBanned === true)) {
    return NextResponse.json({ error: 'You cannot remove or ban your own owner account.' }, { status: 400 });
  }

  const pool = await ensurePlatformSchema();
  const targetRes = await pool.query('SELECT name, email, role FROM users WHERE id = $1', [targetId]);
  const target = targetRes.rows[0];
  if (!target) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
  const targetLabel = `${target.name} (${target.email})`;

  if (body?.removeStaff === true) {
    if (target.role === 'owner') return NextResponse.json({ error: 'The owner account cannot be removed.' }, { status: 400 });
    await pool.query("UPDATE users SET role = 'user', permissions = '[]', session_version = session_version + 1 WHERE id = $1", [targetId]);
    await logStaffAction(req, user, 'remove_staff', `Removed staff access from ${targetLabel}`);
    return NextResponse.json({ ok: true });
  }

  if (typeof body?.isBanned === 'boolean') {
    await pool.query('UPDATE users SET is_banned = $2, session_version = session_version + 1 WHERE id = $1', [targetId, body.isBanned]);
    await logStaffAction(req, user, body.isBanned ? 'ban_user' : 'unban_user', `${body.isBanned ? 'Banned' : 'Unbanned'} ${targetLabel}`);
    return NextResponse.json({ ok: true });
  }

  const permissions = cleanPermissions(body?.permissions);
  await pool.query('UPDATE users SET permissions = $1 WHERE id = $2', [JSON.stringify(permissions), targetId]);
  await logStaffAction(req, user, 'update_permissions', `Updated permissions for ${targetLabel}: ${permissions.join(', ') || 'none'}`);
  return NextResponse.json({ ok: true });
}
