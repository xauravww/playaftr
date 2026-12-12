import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getUserProfile, updateUserProfile } from '@/lib/platform-db';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const profile = await getUserProfile(user.id);
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const result = await updateUserProfile(user.id, {
    name: body.name ? String(body.name) : undefined,
    phone: body.phone ? String(body.phone) : undefined,
    gamerTag: body.gamerTag ? String(body.gamerTag) : undefined,
    gender: body.gender ? String(body.gender) : undefined,
    avatarUrl: body.avatarUrl ? String(body.avatarUrl) : undefined,
    dob: body.dob ? String(body.dob) : undefined,
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }
  return NextResponse.json({ profile: result.user });
}
