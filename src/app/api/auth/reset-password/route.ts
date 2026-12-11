import { NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { isResetToken, newPasswordError } from '@/lib/auth-validation';
import { consumePasswordReset, hasValidPasswordReset } from '@/lib/db';
import { hashResetToken } from '@/lib/password-reset';

function invalidLink() {
  return NextResponse.json({ error: 'This reset link is invalid or has expired. Request a new link.' }, { status: 410 });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!isResetToken(body?.token)) return invalidLink();

  const password = typeof body?.password === 'string' ? body.password : '';
  const validationError = newPasswordError(password);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  try {
    const tokenHash = hashResetToken(body.token);
    if (!(await hasValidPasswordReset(tokenHash))) return invalidLink();
    const consumed = await consumePasswordReset(tokenHash, hashPassword(password));
    return consumed ? NextResponse.json({ ok: true }) : invalidLink();
  } catch {
    console.error('PlayAftr password reset failed.');
    return NextResponse.json({ error: 'Couldn’t update your password. Try again.' }, { status: 500 });
  }
}
