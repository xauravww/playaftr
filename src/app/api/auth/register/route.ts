import { NextRequest, NextResponse } from 'next/server';
import { createUser, findUserByEmail, findUserIdByReferralCode } from '@/lib/db';
import { assertSessionConfigured, hashPassword, startSession } from '@/lib/auth';
import { newPasswordError, normalizeEmail } from '@/lib/auth-validation';
import { sendWelcomeEmail } from '@/lib/mail';
import { awardLoyaltyPoints } from '@/lib/platform-db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!name || !email) {
      return NextResponse.json({ error: 'Enter your name and a valid email address.' }, { status: 400 });
    }
    const validationError = newPasswordError(password);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

    assertSessionConfigured();
    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const referralCode = typeof body?.referralCode === 'string' ? body.referralCode.trim() : '';
    const referredBy = referralCode ? await findUserIdByReferralCode(referralCode).catch(() => null) : null;
    if (referralCode && !referredBy) {
      return NextResponse.json({ error: 'Referral code not found. Check the code and try again.' }, { status: 400 });
    }

    const user = await createUser({
      email,
      name,
      passwordHash: hashPassword(password),
      role: 'user',
      referredBy,
    });
    if (referredBy && referredBy !== user.id) {
      await awardLoyaltyPoints(referredBy, 100, 'Referral bonus').catch(() => {});
    }

    const response = startSession(user, 201);
    sendWelcomeEmail(user.email);
    return response;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === '23505') {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }
    console.error('PlayAftr registration failed.');
    return NextResponse.json({ error: 'Registration failed.' }, { status: 500 });
  }
}
