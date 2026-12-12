import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, hashPassword } from '@/lib/auth';
import { createUser, findUserByEmail } from '@/lib/db';
import { ensurePlatformSchema } from '@/lib/platform-db';

function getRequestMeta(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : (req.headers.get('x-real-ip') || 'unknown');
  const userAgent = req.headers.get('user-agent') || 'unknown';
  return { ip, userAgent };
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Owner/Admin access required.' }, { status: 403 });
  }
  const pool = await ensurePlatformSchema();
  const [staffRes, logsRes] = await Promise.all([
    pool.query(
      `SELECT id, email, name, role, permissions, is_banned, created_at FROM users WHERE role = 'admin' ORDER BY created_at DESC`,
    ),
    pool.query(
      `SELECT l.*, u.email AS staff_email FROM staff_logs l LEFT JOIN users u ON u.id = l.staff_id ORDER BY l.created_at DESC LIMIT 50`,
    ),
  ]);
  return NextResponse.json({ staff: staffRes.rows, logs: logsRes.rows });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }
  const body = await req.json();
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const permissions = Array.isArray(body.permissions) ? body.permissions : ['bookings'];

  if (!name || !email || password.length < 6) {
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
  const { ip, userAgent } = getRequestMeta(req);
  await pool.query(
    `INSERT INTO staff_logs (id, staff_id, staff_name, action, details, ip_address, user_agent, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [`slog_${Date.now().toString(36)}`, user.id, user.name, 'create_staff', `Created staff ${email}`, ip, userAgent, new Date().toISOString()],
  );
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }
  const body = await req.json();
  const pool = await ensurePlatformSchema();
  await pool.query('UPDATE users SET permissions = $1 WHERE id = $2', [
    JSON.stringify(body.permissions || []),
    body.id,
  ]);
  const { ip, userAgent } = getRequestMeta(req);
  const targetRes = await pool.query('SELECT name, email FROM users WHERE id = $1', [body.id]);
  const target = targetRes.rows[0];
  const targetLabel = target ? `${target.name} (${target.email})` : body.id;
  await pool.query(
    `INSERT INTO staff_logs (id, staff_id, staff_name, action, details, ip_address, user_agent, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [`slog_${Date.now().toString(36)}`, user.id, user.name, 'update_permissions', `Updated permissions for ${targetLabel}`, ip, userAgent, new Date().toISOString()],
  );
  return NextResponse.json({ ok: true });
}
