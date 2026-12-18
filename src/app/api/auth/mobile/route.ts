import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { assertSessionConfigured, startSession } from '@/lib/auth';
import {
  createMobileUser,
  ensureSchema,
  findUserByPhone,
  findUserIdByReferralCode,
} from '@/lib/db';
import { awardLoyaltyPoints } from '@/lib/platform-db';

function digitsOf(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '') : '';
}

function hashOtp(phone: string, code: string): string {
  const pepper = process.env.AUTH_SECRET || 'playaftr-dev-pepper';
  return crypto.createHash('sha256').update(`${pepper}:${phone}:${code}`).digest('hex');
}

async function grantReferralBonus(referralCode: string | undefined, newUserId: string) {
  if (!referralCode) return;
  const referrerId = await findUserIdByReferralCode(referralCode).catch(() => null);
  if (!referrerId || referrerId === newUserId) return;
  await awardLoyaltyPoints(referrerId, 100, 'Referral bonus').catch(() => {});
}

async function sendOtp(phone: string, code: string): Promise<boolean> {
  const webhook = process.env.SMS_WEBHOOK_URL?.trim();
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code, message: `Your PlayAftr code is ${code}. It expires in 10 minutes.` }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
  if (process.env.NODE_ENV !== 'production') {
    console.info(`[dev] PlayAftr OTP for ${phone}: ${code}`);
    return true;
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const action = typeof body?.action === 'string' ? body.action : '';
    const phone = digitsOf(body?.phone);
    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json({ error: 'Enter a 10-digit mobile number.' }, { status: 400 });
    }
    const pool = await ensureSchema();

    if (action === 'request') {
      const { rows: existing } = await pool.query<{ requested_at: string; expires_at: string }>(
        'SELECT requested_at, expires_at FROM mobile_otps WHERE phone = $1',
        [phone],
      );
      const last = existing[0];
      if (last && Date.now() - Date.parse(last.requested_at) < 30_000 && Date.parse(last.expires_at) > Date.now()) {
        return NextResponse.json({ error: 'Wait 30 seconds before requesting another code.' }, { status: 429 });
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      await pool.query(
        `INSERT INTO mobile_otps (phone, code_hash, expires_at, attempts, requested_at)
         VALUES ($1, $2, NOW() + INTERVAL '10 minutes', 0, NOW())
         ON CONFLICT (phone) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, attempts = 0, requested_at = NOW()`,
        [phone, hashOtp(phone, code)],
      );
      const sent = await sendOtp(phone, code);
      if (!sent) {
        return NextResponse.json({ error: 'SMS codes are not configured yet. Sign in with email, or ask the front desk to set up your account.' }, { status: 503 });
      }
      const devCode = process.env.NODE_ENV !== 'production' && !process.env.SMS_WEBHOOK_URL ? code : undefined;
      return NextResponse.json({ ok: true, ...(devCode ? { devCode } : {}) });
    }

    if (action === 'verify') {
      assertSessionConfigured();
      const code = typeof body?.code === 'string' ? body.code.trim() : '';
      if (!/^\d{6}$/.test(code)) return NextResponse.json({ error: 'Enter the 6-digit code.' }, { status: 400 });
      const { rows } = await pool.query<{ code_hash: string; expires_at: string; attempts: number }>(
        'SELECT code_hash, expires_at, attempts FROM mobile_otps WHERE phone = $1',
        [phone],
      );
      const row = rows[0];
      if (!row) return NextResponse.json({ error: 'Request a code first.' }, { status: 400 });
      if (Date.parse(row.expires_at) < Date.now()) {
        await pool.query('DELETE FROM mobile_otps WHERE phone = $1', [phone]);
        return NextResponse.json({ error: 'That code has expired. Request a new one.' }, { status: 400 });
      }
      if (row.attempts >= 5) {
        await pool.query('DELETE FROM mobile_otps WHERE phone = $1', [phone]);
        return NextResponse.json({ error: 'Too many wrong attempts. Request a new code.' }, { status: 429 });
      }
      const expected = Buffer.from(row.code_hash);
      const actual = Buffer.from(hashOtp(phone, code));
      if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
        await pool.query('UPDATE mobile_otps SET attempts = attempts + 1 WHERE phone = $1', [phone]);
        return NextResponse.json({ error: 'That code is incorrect.' }, { status: 401 });
      }
      await pool.query('DELETE FROM mobile_otps WHERE phone = $1', [phone]);

      const existingUser = await findUserByPhone(phone);
      if (existingUser) {
        if ((existingUser as { is_banned?: boolean }).is_banned) {
          return NextResponse.json({ error: 'This account is suspended. Contact the cafe.' }, { status: 403 });
        }
        return startSession(existingUser);
      }
      const name = typeof body?.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 80) : 'Player';
      const referralCode = typeof body?.referralCode === 'string' ? body.referralCode.trim() : undefined;
      const referredBy = referralCode ? await findUserIdByReferralCode(referralCode).catch(() => null) : null;
      if (referralCode && !referredBy) {
        return NextResponse.json({ error: 'Referral code not found. Check the code and try again.' }, { status: 400 });
      }
      const created = await createMobileUser({ phone, name, referredBy });
      await grantReferralBonus(referralCode, created.id);
      return startSession(created, 201);
    }

    if (action === 'quick') {
      assertSessionConfigured();
      const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 80) : '';
      if (!name) return NextResponse.json({ error: 'Enter your name.' }, { status: 400 });
      const existingUser = await findUserByPhone(phone);
      if (existingUser) {
        return NextResponse.json({ error: 'An account already uses this number. Verify with an OTP code instead.' }, { status: 409 });
      }
      const referralCode = typeof body?.referralCode === 'string' ? body.referralCode.trim() : undefined;
      const referredBy = referralCode ? await findUserIdByReferralCode(referralCode).catch(() => null) : null;
      if (referralCode && !referredBy) {
        return NextResponse.json({ error: 'Referral code not found. Check the code and try again.' }, { status: 400 });
      }
      const created = await createMobileUser({ phone, name, referredBy });
      await grantReferralBonus(referralCode, created.id);
      return startSession(created, 201);
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('Mobile auth failed.', error);
    return NextResponse.json({ error: 'Could not sign you in with mobile. Try again.' }, { status: 500 });
  }
}
