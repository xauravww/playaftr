import { NextRequest, NextResponse } from 'next/server';
import { createUser, findUserByEmail } from '@/lib/db';
import { assertSessionConfigured, hashPassword, startSession } from '@/lib/auth';
import { newPasswordError, normalizeEmail } from '@/lib/auth-validation';
import { sendWelcomeEmail } from '@/lib/mail';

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

    const user = await createUser({
      email,
      name,
      passwordHash: hashPassword(password),
      role: 'user',
    });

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
