import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail } from '@/lib/db';
import { verifyPassword, startSession } from '@/lib/auth';
import { normalizeEmail } from '@/lib/auth-validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Enter your email and password.' }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (user && (!user.password_hash || user.password_hash === 'GOOGLE_OAUTH_ONLY')) {
      return NextResponse.json(
        {
          error: 'This account uses Google Sign-In. Sign in with Google, or use Forgot password to set a password for email login.',
          code: 'GOOGLE_ACCOUNT_NO_PASSWORD',
        },
        { status: 401 },
      );
    }
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    if ((user as { is_banned?: boolean }).is_banned) {
      return NextResponse.json({ error: 'This account is suspended. Contact the cafe for help.' }, { status: 403 });
    }

    return startSession(user);
  } catch {
    console.error('PlayAftr sign-in failed.');
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
