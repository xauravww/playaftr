import { NextRequest, NextResponse } from 'next/server';
import { tryCreateBooking, listBookings, expireStaleHolds, getBooking, getBookingById, updateBookingStatusById } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { formatMinutesToTime, getCafeClock } from '@/lib/slots';
import { sendBookingEmail } from '@/lib/mail';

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
    if (walkIn && user.role !== 'admin') {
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

    const result = await tryCreateBooking({
      phone: String(body.phone || user.phone || ''),
      stationId: String(body.stationId || ''),
      stationName: body.stationName ? String(body.stationName) : undefined,
      date,
      timeSlot: walkIn ? formatMinutesToTime(now.minutes) : String(body.timeSlot || ''),
      durationHours: walkIn ? Number(body.durationHours) : Number(body.durationHours) || 2,
      gamerName: gamerName || user.name,
      gamerTag: walkIn ? String(body.gamerTag ?? '').trim() : undefined,
      email: walkIn ? undefined : body.email ? String(body.email) : user.email,
      walkIn,
      reserve,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    if (!walkIn && result.booking.status === 'confirmed') sendBookingEmail(user.email, result.booking);
    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

// GET /api/bookings?stationId=&date= — list bookings for a station/date, or ?all=true for admin
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';

    if (all) {
      const user = await getSessionUser();
      if (!user || user.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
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

// PATCH /api/bookings — update booking status (admin) or confirm held booking
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const url = new URL(req.url);
    const id = String(body.id || url.pathname.split('/').pop() || '');
    if (!id) return NextResponse.json({ error: 'Missing booking id.' }, { status: 400 });

    const booking = await getBookingById(id);
    if (!booking) return NextResponse.json({ error: 'Not found.' }, { status: 404 });

    if (body.status) {
      const user = await getSessionUser();
      if (!user || user.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
      }
      const allowed = ['held', 'confirmed', 'active', 'completed', 'cancelled'];
      if (!allowed.includes(String(body.status))) {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
      }
      await updateBookingStatusById(id, String(body.status));
      return NextResponse.json({ ok: true, id, status: body.status });
    }

    return NextResponse.json({ ok: true, id });
  } catch {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
