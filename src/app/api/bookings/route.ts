import { NextRequest, NextResponse } from 'next/server';
import { tryCreateBooking, listBookings, expireStaleHolds, getBookingById, updateBookingStatusById } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

// POST /api/bookings — create a booking (requires logged-in user)
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Please log in to book a slot.' }, { status: 401 });
    }

    await expireStaleHolds();
    const body = await req.json();

    const result = await tryCreateBooking({
      phone: String(body.phone || user.phone || ''),
      stationId: String(body.stationId || ''),
      stationName: body.stationName ? String(body.stationName) : undefined,
      date: String(body.date || ''),
      timeSlot: String(body.timeSlot || ''),
      durationHours: Number(body.durationHours) || 2,
      gamerName: body.gamerName ? String(body.gamerName) : user.name,
      email: body.email ? String(body.email) : user.email,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json(
      { booking: { ...result.booking, confirmToken: undefined } },
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

// GET /api/bookings?stationId=&date= — list bookings for a station/date, or ?all=true for admin
export async function GET(req: NextRequest) {
  try {
    await expireStaleHolds();
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';

    if (all) {
      const user = await getSessionUser();
      if (!user || user.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
      }
      const rows = await listBookings();
      return NextResponse.json({ bookings: rows });
    }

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
  } catch (e) {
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
  } catch (e) {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
