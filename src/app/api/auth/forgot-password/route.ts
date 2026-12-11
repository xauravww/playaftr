import { NextResponse } from 'next/server';
import { normalizeEmail } from '@/lib/auth-validation';
import { queuePasswordReset } from '@/lib/password-reset';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = normalizeEmail(body?.email);
  if (!email) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });

  if (!queuePasswordReset(email)) {
    return NextResponse.json({ error: 'Password reset email is temporarily unavailable. Try again later.' }, { status: 503 });
  }

  // The account lookup and email delivery happen after this identical response.
  return NextResponse.json({ ok: true }, { status: 202 });
}
