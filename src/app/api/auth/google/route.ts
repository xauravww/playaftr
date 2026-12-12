import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

function getSafeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/account';
  return raw;
}

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const nextPath = getSafeNext(req.nextUrl.searchParams.get('next'));

  if (!clientId) {
    const url = new URL(nextPath, req.nextUrl.origin);
    url.searchParams.set('authError', 'Google Sign-In is not configured on this server.');
    return NextResponse.redirect(url);
  }

  const state = crypto.randomBytes(24).toString('hex');
  const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;

  const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleAuthUrl.searchParams.set('client_id', clientId);
  googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
  googleAuthUrl.searchParams.set('response_type', 'code');
  googleAuthUrl.searchParams.set('scope', 'openid email profile');
  googleAuthUrl.searchParams.set('state', state);
  googleAuthUrl.searchParams.set('prompt', 'select_account');

  const res = NextResponse.redirect(googleAuthUrl);
  res.cookies.set('playaftr_google_oauth', JSON.stringify({ state, next: nextPath }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });
  return res;
}
