import { NextRequest, NextResponse } from 'next/server';
import { findOrLinkGoogleUser } from '@/lib/db';
import { startSession } from '@/lib/auth';
import { normalizeEmail } from '@/lib/auth-validation';

function redirectWithError(origin: string, nextPath: string, message: string) {
  const url = new URL(nextPath, origin);
  url.searchParams.set('authError', message);
  const res = NextResponse.redirect(url);
  res.cookies.delete('playaftr_google_oauth');
  return res;
}

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const rawCookie = req.cookies.get('playaftr_google_oauth')?.value;
  let expectedState = '';
  let nextPath = '/account';

  if (rawCookie) {
    try {
      const parsed = JSON.parse(rawCookie) as { state?: string; next?: string };
      expectedState = parsed.state || '';
      if (parsed.next && parsed.next.startsWith('/') && !parsed.next.startsWith('//')) {
        nextPath = parsed.next;
      }
    } catch {
      // Invalid cookie
    }
  }

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const oauthError = req.nextUrl.searchParams.get('error');

  if (oauthError) {
    return redirectWithError(origin, nextPath, 'Google sign-in was cancelled or denied.');
  }

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectWithError(origin, nextPath, 'Invalid or expired Google sign-in session. Please try again.');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return redirectWithError(origin, nextPath, 'Google Sign-In is not configured on this server.');
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError(origin, nextPath, 'Could not verify Google sign-in. Please try again.');
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return redirectWithError(origin, nextPath, 'Could not obtain Google access token.');
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userInfoRes.ok) {
      return redirectWithError(origin, nextPath, 'Could not fetch Google profile.');
    }

    const userInfo = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!userInfo.sub || !userInfo.email || userInfo.email_verified !== true) {
      return redirectWithError(origin, nextPath, 'Your Google email must be verified to sign in.');
    }

    const email = normalizeEmail(userInfo.email);
    if (!email) {
      return redirectWithError(origin, nextPath, 'Google account did not return a valid email address.');
    }
    const name = (userInfo.name || email.split('@')[0] || 'Player').trim();
    const user = await findOrLinkGoogleUser({
      googleId: userInfo.sub,
      email,
      name,
      avatarUrl: userInfo.picture,
    });

    const redirectRes = NextResponse.redirect(new URL(nextPath, origin));
    redirectRes.cookies.delete('playaftr_google_oauth');
    const sessionRes = startSession(user);
    const sessionCookie = sessionRes.cookies.get('playaftr_session');
    if (sessionCookie) {
      redirectRes.cookies.set(sessionCookie);
    }
    return redirectRes;
  } catch {
    return redirectWithError(origin, nextPath, 'Google sign-in failed. Please try again.');
  }
}
