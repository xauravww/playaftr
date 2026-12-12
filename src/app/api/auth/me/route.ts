import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getSessionUser, verifySessionToken } from '@/lib/auth';
import { findUserSession } from '@/lib/db';

export async function GET() {
  const user = await getSessionUser();
  const cookieStore = await cookies();
  const impToken = cookieStore.get('playaftr_impersonator')?.value;
  let impersonating: { id: string; name: string; email: string } | null = null;

  if (impToken) {
    const impSession = verifySessionToken(impToken);
    if (impSession) {
      const owner = await findUserSession(impSession.id);
      if (owner) {
        impersonating = { id: owner.id, name: owner.name, email: owner.email };
      }
    }
  }

  return NextResponse.json({ user, impersonating });
}
