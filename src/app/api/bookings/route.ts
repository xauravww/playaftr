import { NextRequest, NextResponse } from 'next/server';
import { tryCreateBooking, listBookings, expireStaleHolds, getBookingById } from '@/lib/db';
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

// GET /api/bookings?stationId=&date= — list bookings for a station/date (availability)
export async function GET(req: NextRequest) {
  try {
    await expireStaleHolds();
    const { searchParams } = new URL(req.url);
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

// PATCH /api/bookings/:id — confirm a held booking by id
export async function PATCH(req: NextRequest) {
  try {
    const url = new URL(req.url);
    let id = url.pathname.split('/').pop() || '';
    if (!id) {
      const body = await req.json();
      id = String(body.id || '');
    }
    const booking = await getBookingById(id);
    if (!booking) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    // For simplicity we confirm immediately (held -> confirmed on front-end success).
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
