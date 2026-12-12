import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getUserProfile, updateUserProfile } from '@/lib/platform-db';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const profile = await getUserProfile(user.id);
    if (!profile) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    return NextResponse.json({ profile });
  } catch (error) {
    console.error('GET /api/profile failed.', error);
    return NextResponse.json({ error: 'Could not load your profile.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Enter your profile details.' }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    const text = (key: string) => (typeof input[key] === 'string' ? (input[key] as string) : undefined);

    const result = await updateUserProfile(user.id, {
      name: text('name'),
      phone: text('phone'),
      gamerTag: text('gamerTag'),
      gender: text('gender'),
      avatarUrl: text('avatarUrl'),
      dob: text('dob'),
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ profile: result.user });
  } catch (error) {
    console.error('PATCH /api/profile failed.', error);
    return NextResponse.json({ error: 'Could not save your profile.' }, { status: 500 });
  }
}
