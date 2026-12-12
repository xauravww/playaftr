import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { adjustWallet, getUserProfile, listWalletTransactions } from '@/lib/platform-db';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const [profile, transactions] = await Promise.all([
    getUserProfile(user.id),
    listWalletTransactions(user.id),
  ]);
  return NextResponse.json({ balance: profile?.wallet_balance ?? 0, transactions });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount === 0) {
    return NextResponse.json({ error: 'Enter a valid non-zero amount.' }, { status: 400 });
  }

  const targetUserId = body.userId && user.role === 'admin' ? String(body.userId) : user.id;
  const isManualAdmin = Boolean(body.userId && user.role === 'admin');

  if (!isManualAdmin && amount < 0) {
    return NextResponse.json({ error: 'Only admins can deduct wallet balance manually.' }, { status: 403 });
  }

  const result = await adjustWallet({
    userId: targetUserId,
    amount,
    type: isManualAdmin ? (amount > 0 ? 'manual_credit' : 'manual_debit') : 'topup',
    reason: String(body.reason || (amount > 0 ? 'Wallet top-up' : 'Manual deduction')),
    staffId: isManualAdmin ? user.id : undefined,
    staffName: isManualAdmin ? user.name : undefined,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result);
}
