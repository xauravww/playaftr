import { NextRequest, NextResponse } from 'next/server';
import {
  applySessionAction,
  expireStaleHolds,
  getBooking,
  getBookingById,
  listBookings,
  tryCreateBooking,
  updateBookingStatusById,
  type BookingRow,
  type SessionAction,
} from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { formatMinutesToTime, getCafeClock } from '@/lib/slots';
import { calculateBookingAmounts, type PromoCode } from '@/lib/booking-pricing';
import { sendBookingEmail } from '@/lib/mail';
import {
  adjustWallet,
  awardLoyaltyPoints,
  createNotification,
  ensurePlatformSchema,
  getUserProfile,
} from '@/lib/platform-db';

const PAYMENT_METHODS = ['cash', 'wallet', 'upi', 'card'] as const;
type PaymentMethod = (typeof PAYMENT_METHODS)[number];

async function notifyBookingUser(booking: BookingRow, title: string, message: string) {
  if (booking.user_id) {
    await createNotification(booking.user_id, title, message).catch(() => {});
  }
}

// Ends a session: builds the bill (station time + food orders on the booking,
// minus the booking fee already paid), optionally charges the wallet,
// stores a receipt, awards loyalty points, and notifies the customer.
async function finalizeSessionEnd(
  booking: BookingRow,
  paymentMethod: PaymentMethod,
  staff: { id: string; name: string },
): Promise<{ ok: true; receiptId: string; total: number } | { ok: false; error: string }> {
  const pool = await ensurePlatformSchema();
  const { rows: stationRows } = await pool.query<{ data: { hourlyRate?: number; name?: string } }>(
    'SELECT data FROM stations WHERE id = $1',
    [booking.station_id],
  );
  const hourlyRate = Number(stationRows[0]?.data?.hourlyRate ?? 0);
  const stationCharge = Math.round(hourlyRate * (booking.duration_hours || 0));
  const { rows: foodRows } = await pool.query<{ items: unknown; total_amount: number }>(
    "SELECT items, total_amount FROM kitchen_orders WHERE booking_id = $1 AND status != 'cancelled'",
    [booking.id],
  );
  const foodTotal = foodRows.reduce((sum, row) => sum + Number(row.total_amount || 0), 0);
  const bookingFood = Array.isArray(booking.food_items)
    ? (booking.food_items as { name: string; price: number; quantity: number }[])
    : [];
  const bookingFoodTotal = bookingFood.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  const allFood = [...foodRows.flatMap((row) => Array.isArray(row.items) ? (row.items as { name: string; price: number; quantity: number }[]) : []), ...bookingFood];
  const feeCredit = Number(booking.booking_fee ?? 49 * (booking.player_count ?? 1));
  const discount = Number(booking.discount_amount ?? 0);
  const total = Math.max(0, stationCharge + foodTotal + bookingFoodTotal - feeCredit - discount);

  if (paymentMethod === 'wallet') {
    if (!booking.user_id) return { ok: false, error: 'Link a customer account to charge the wallet, or take cash, UPI or card.' };
    if (total > 0) {
      const debit = await adjustWallet({
        userId: booking.user_id,
        amount: -total,
        type: 'session_payment',
        reason: `Gaming session ${booking.id}`,
        staffId: staff.id,
        staffName: staff.name,
      });
      if (!debit.ok) return { ok: false, error: debit.error };
    }
  }

  const ended = await applySessionAction(booking.id, 'end');
  if (!ended.ok) return ended;

  const receiptId = `rcpt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const items = [
    { name: `${booking.station_name || 'Gaming station'} (${booking.duration_hours}h)`, amount: stationCharge },
    ...allFood.map((item) => ({ name: item.name, amount: Number(item.price || 0) * Number(item.quantity || 1) })),
    ...(discount > 0 ? [{ name: 'Promo discount', amount: -discount }] : []),
  ];
  await pool.query(
    `INSERT INTO receipts (id, booking_id, user_id, customer_name, items, booking_fee_credit, discount_amount, total_amount, payment_method, staff_id, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [receiptId, booking.id, booking.user_id, booking.gamer_name, JSON.stringify(items), feeCredit, discount, total, paymentMethod, staff.id, new Date().toISOString()],
  );
  await pool.query('UPDATE bookings SET receipt_id = $2, payment_method = $3 WHERE id = $1', [booking.id, receiptId, paymentMethod]);

  if (booking.user_id) {
    const points = Math.max(1, Math.round((booking.duration_hours || 0) * 10)) + Math.floor((foodTotal + bookingFoodTotal) / 10);
    await awardLoyaltyPoints(booking.user_id, points, 'Gaming session').catch(() => {});
    await createNotification(
      booking.user_id,
      'Payment receipt ready',
      `Session ${booking.id} ended. Total paid: ₹${total} (${paymentMethod}). Booking fee credit applied: ₹${feeCredit}. Receipt ${receiptId}.`,
    ).catch(() => {});
  }
  return { ok: true, receiptId, total };
}

// POST /api/bookings — create a booking (requires logged-in user)
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Please log in to book a slot.' }, { status: 401 });
    }

    const body = await req.json();
    const walkIn = body.walkIn === true;
    const reserve = !walkIn && body.reserve === true;
    if (walkIn && !hasPermission(user, 'bookings:create')) {
      return NextResponse.json({ error: 'Staff access is required to start a walk-in.' }, { status: 403 });
    }

    const gamerName = String(body.gamerName ?? '').trim();
    if (walkIn && (!gamerName || !String(body.stationId ?? '').trim())) {
      return NextResponse.json({ error: 'Enter the player’s name and choose a station.' }, { status: 400 });
    }

    const now = getCafeClock();
    const date = walkIn ? now.date : String(body.date || '');
    if (reserve && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < now.date)) {
      return NextResponse.json({ error: 'Choose today or a future date.' }, { status: 400 });
    }

    await expireStaleHolds();

    const profile = walkIn ? null : await getUserProfile(user.id).catch(() => null);
    const playerCountRaw = Number(body.playerCount ?? body.players ?? 1);

    // Booking extras are priced on the server from the live menu, never trusted
    // from the client. Untracked items still need to exist on the menu.
    const rawFood = Array.isArray(body.foodItems) ? body.foodItems : [];
    const foodItems: { id: string; name: string; price: number; quantity: number }[] = [];
    if (rawFood.length && !walkIn) {
      const pool = await ensurePlatformSchema();
      const { rows: menuRows } = await pool.query<{ data: { id: string; name: string; price: number; isSoldOut?: boolean; stockQty?: number } }>(
        'SELECT data FROM food_items',
      );
      const menu = menuRows.map((row) => row.data);
      for (const entry of rawFood) {
        const want = entry && typeof entry === 'object' ? (entry as Record<string, unknown>) : {};
        const id = typeof want.id === 'string' ? want.id : '';
        const qtyRaw = Number(want.quantity);
        const quantity = Number.isInteger(qtyRaw) && qtyRaw >= 1 && qtyRaw <= 50 ? qtyRaw : 0;
        if (!id || !quantity) continue;
        const found = menu.find((item) => item.id === id);
        if (!found) return NextResponse.json({ error: 'One of the extras is no longer on the menu. Remove it and try again.' }, { status: 400 });
        if (found.isSoldOut || found.stockQty === 0) return NextResponse.json({ error: `"${found.name}" is sold out right now.` }, { status: 400 });
        if (typeof found.stockQty === 'number' && found.stockQty < quantity) {
          return NextResponse.json({ error: `Only ${found.stockQty} left of "${found.name}".` }, { status: 400 });
        }
        foodItems.push({ id: found.id, name: found.name, price: Number(found.price) || 0, quantity });
      }
    }

    let stationHourlyRate = 0;
    if (!walkIn && (foodItems.length || body.discountCode)) {
      const pool = await ensurePlatformSchema();
      if (!walkIn) {
        const { rows: stationRows } = await pool.query<{ data: { hourlyRate?: number } }>(
          'SELECT data FROM stations WHERE id = $1',
          [String(body.stationId || '')],
        );
        stationHourlyRate = Number(stationRows[0]?.data?.hourlyRate ?? 0);
      }
    }
    const stationCost = stationHourlyRate * (Number(body.durationHours) || 2);
    const foodCost = foodItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const promoCode = typeof body.discountCode === 'string' ? (body.discountCode as PromoCode) : null;
    const { discount } = walkIn ? { discount: 0 } : calculateBookingAmounts(stationCost, foodCost, promoCode);

    const result = await tryCreateBooking({
      phone: String(body.phone || user.phone || ''),
      stationId: String(body.stationId || ''),
      stationName: body.stationName ? String(body.stationName) : undefined,
      date,
      timeSlot: walkIn ? formatMinutesToTime(now.minutes) : String(body.timeSlot || ''),
      durationHours: walkIn ? Number(body.durationHours) : Number(body.durationHours) || 2,
      gamerName: gamerName || user.name,
      gamerTag: walkIn ? String(body.gamerTag ?? '').trim() : String(body.gamerTag ?? '').trim() || profile?.gamer_tag || undefined,
      email: walkIn ? undefined : body.email ? String(body.email) : user.email,
      userId: walkIn ? undefined : user.id,
      playerCount: Number.isInteger(playerCountRaw) ? playerCountRaw : 1,
      walkIn,
      reserve,
      foodItems,
      discountAmount: discount,
      specialRequests: !walkIn && typeof body.specialRequests === 'string' ? body.specialRequests.trim().slice(0, 300) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    if (!walkIn && result.booking.status === 'confirmed') {
      sendBookingEmail(user.email, result.booking);
      await createNotification(
        user.id,
        'Booking confirmed',
        `Booking ${result.booking.id} confirmed for ${result.booking.date}. Booking fee ₹${result.booking.bookingFee} will be credited to your final bill.`,
      ).catch(() => {});
    }
    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

// GET /api/bookings?stationId=&date= — list bookings for a station/date,
// ?all=true for admin, ?mine=true for the signed-in customer's own bookings.
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';
    const mine = searchParams.get('mine') === 'true';

    if (mine) {
      const user = await getSessionUser();
      if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      await expireStaleHolds();
      const rows = await listBookings();
      const own = rows.filter((row) => row.user_id === user.id || (row.email && row.email.toLowerCase() === user.email.toLowerCase()));
      return NextResponse.json({ bookings: own.map((row) => getBooking(row)) });
    }

    if (all) {
      const user = await getSessionUser();
      if (!hasPermission(user, 'bookings:view')) {
        return NextResponse.json({ error: 'Bookings access required.' }, { status: 403 });
      }
      await expireStaleHolds();
      const rows = await listBookings();
      return NextResponse.json({ bookings: rows.map((row) => getBooking(row)) });
    }

    await expireStaleHolds();
    const stationId = searchParams.get('stationId');
    const date = searchParams.get('date');

    const rows = stationId && date ? await listBookings({ stationId, date }) : [];
    const slots = rows
      .filter((r) => r.status !== 'cancelled')
      .map((r) => ({
        timeSlot: r.time_slot,
        durationHours: r.duration_hours || 2,
        status: r.status,
      }));
    return NextResponse.json({ slots });
  } catch {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

// PATCH /api/bookings — session controls (start/pause/resume/extend/end),
// booking status changes (admin), all with customer notifications.
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const url = new URL(req.url);
    const id = String(body.id || url.pathname.split('/').pop() || '');
    if (!id) return NextResponse.json({ error: 'Missing booking id.' }, { status: 400 });

    const booking = await getBookingById(id);
    if (!booking) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    const user = await getSessionUser();
    if (!hasPermission(user, 'bookings:edit')) {
      return NextResponse.json({ error: 'Staff access required.' }, { status: 403 });
    }
    const staffUser = user!;

    const action = typeof body.action === 'string' ? (body.action as SessionAction) : null;
    if (action && ['start', 'pause', 'resume', 'extend', 'end'].includes(action)) {
      if (action === 'end') {
        const paymentMethod = (PAYMENT_METHODS.includes(body.paymentMethod) ? body.paymentMethod : 'cash') as PaymentMethod;
        const finished = await finalizeSessionEnd(booking, paymentMethod, { id: staffUser.id, name: staffUser.name });
        if (!finished.ok) return NextResponse.json({ error: finished.error }, { status: 400 });
        const updated = await getBookingById(id);
        return NextResponse.json({ ok: true, id, booking: updated ? getBooking(updated) : undefined, receiptId: finished.receiptId, total: finished.total });
      }
      const result = await applySessionAction(id, action, body.extendHours != null ? Number(body.extendHours) : undefined);
      if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
      const titles: Record<string, string> = {
        start: 'Session started',
        pause: 'Session paused',
        resume: 'Session resumed',
        extend: 'Session extended',
      };
      await notifyBookingUser(result.booking, titles[action] ?? 'Session update', `Booking ${id} update: ${action}.`).catch(() => {});
      return NextResponse.json({ ok: true, id, booking: getBooking(result.booking) });
    }

    if (body.status) {
      const allowed = ['held', 'confirmed', 'active', 'completed', 'cancelled'];
      if (!allowed.includes(String(body.status))) {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
      }
      if (String(body.status) === 'completed') {
        const paymentMethod = (PAYMENT_METHODS.includes(body.paymentMethod) ? body.paymentMethod : 'cash') as PaymentMethod;
        const finished = await finalizeSessionEnd(booking, paymentMethod, { id: staffUser.id, name: staffUser.name });
        if (!finished.ok) return NextResponse.json({ error: finished.error }, { status: 400 });
        return NextResponse.json({ ok: true, id, status: body.status, receiptId: finished.receiptId, total: finished.total });
      }
      if (String(body.status) === 'active') {
        const started = await applySessionAction(id, 'start');
        if (!started.ok) return NextResponse.json({ error: started.error }, { status: 400 });
        await notifyBookingUser(booking, 'Session started', `Booking ${id} has started. Have fun!`).catch(() => {});
        return NextResponse.json({ ok: true, id, status: body.status, booking: getBooking(started.booking) });
      }
      await updateBookingStatusById(id, String(body.status));
      if (String(body.status) === 'cancelled') {
        await notifyBookingUser(booking, 'Booking cancelled', `Booking ${id} was cancelled by the cafe. Contact us on WhatsApp if this is a mistake.`).catch(() => {});
      }
      if (String(body.status) === 'confirmed') {
        await notifyBookingUser(booking, 'Booking confirmed', `Booking ${id} confirmed for ${booking.date}.`).catch(() => {});
      }
      return NextResponse.json({ ok: true, id, status: body.status });
    }

    return NextResponse.json({ ok: true, id });
  } catch {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
