import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { normalizeEmail } from '@/lib/auth-validation';
import {
  adjustWallet,
  createNotification,
  findUserIdByEmail,
  getUserProfile,
  listWalletTransactions,
} from '@/lib/platform-db';

const MAX_WALLET_AMOUNT = 100000;

// GET /api/wallet — the signed-in user's balance and ledger.
// Admin: /api/wallet?email= — another customer's balance for a front-desk adjustment.
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const requestedEmail = new URL(req.url).searchParams.get('email');
    if (requestedEmail) {
      if (!hasPermission(user, 'wallet:view')) {
        return NextResponse.json({ error: 'Wallet access required.' }, { status: 403 });
      }
      const email = normalizeEmail(requestedEmail);
      if (!email) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
      const userId = await findUserIdByEmail(email);
      if (!userId) return NextResponse.json({ error: 'No account uses that email.' }, { status: 404 });
      const profile = await getUserProfile(userId);
      const transactions = await listWalletTransactions(userId);
      return NextResponse.json({
        customer: { id: userId, email: profile?.email ?? email, name: profile?.name ?? '' },
        balance: profile?.wallet_balance ?? 0,
        transactions,
      });
    }

    const [profile, transactions] = await Promise.all([
      getUserProfile(user.id),
      listWalletTransactions(user.id),
    ]);
    return NextResponse.json({ balance: profile?.wallet_balance ?? 0, transactions });
  } catch (error) {
    console.error('GET /api/wallet failed.', error);
    return NextResponse.json({ error: 'Could not load wallet details.' }, { status: 500 });
  }
}

// POST /api/wallet — staff credit/debit with a reason (recorded with staff
// identity). Customers add money at the front desk; no payment gateway is
// connected yet, so the site never credits a wallet on request alone.
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    const amount = Number(body?.amount);

    if (!hasPermission(user, 'wallet:edit')) {
      return NextResponse.json(
        { error: 'Wallet top-ups and adjustments are handled at the front desk. Your balance updates when staff record your payment.' },
        { status: 403 },
      );
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Enter the wallet change.' }, { status: 400 });
    }

    const email = normalizeEmail((body as { email?: unknown }).email);
    if (!email) return NextResponse.json({ error: 'Enter a valid customer email.' }, { status: 400 });

    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > MAX_WALLET_AMOUNT) {
      return NextResponse.json(
        { error: `Enter a whole amount between ₹1 and ₹${MAX_WALLET_AMOUNT}.` },
        { status: 400 },
      );
    }

    const reasonValue = (body as { reason?: unknown }).reason;
    const reason = typeof reasonValue === 'string' ? reasonValue.trim() : '';
    if (reason.length > 120) {
      return NextResponse.json({ error: 'Keep the reason under 120 characters.' }, { status: 400 });
    }

    const userId = await findUserIdByEmail(email);
    if (!userId) return NextResponse.json({ error: 'No account uses that email.' }, { status: 404 });

    const result = await adjustWallet({
      userId,
      amount,
      type: amount > 0 ? 'manual_credit' : 'manual_debit',
      reason: reason || (amount > 0 ? 'Front desk top-up' : 'Front desk deduction'),
      staffId: user.id,
      staffName: user.name,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    await createNotification(
      userId,
      amount > 0 ? 'Wallet credited' : 'Wallet debited',
      `₹${Math.abs(amount)} ${amount > 0 ? 'added to' : 'removed from'} your wallet. Balance: ₹${result.balance}.`,
    ).catch(() => {});
    return NextResponse.json(result);
  } catch (error) {
    console.error('POST /api/wallet failed.', error);
    return NextResponse.json({ error: 'Could not update the wallet.' }, { status: 500 });
  }
}
