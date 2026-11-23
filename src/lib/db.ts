import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { TIME_SLOTS, SPAM_MAX_PER_DAY } from '@/lib/slots';

// Ensure a writable data dir exists
const dataDir = path.join(process.cwd(), '.data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'playaftr.db'));
db.pragma('journal_mode = WAL');

// Bookings table
db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    phone TEXT NOT NULL,
    gamer_name TEXT,
    gamer_tag TEXT,
    email TEXT,
    station_id TEXT NOT NULL,
    station_name TEXT,
    date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    duration_hours INTEGER DEFAULT 2,
    status TEXT NOT NULL DEFAULT 'confirmed',
    pass_pin TEXT,
    created_at TEXT NOT NULL,
    confirm_token TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_slot ON bookings (station_id, date, time_slot);
  CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings (phone, created_at);
`);

export type BookingRow = {
  id: string;
  phone: string;
  gamer_name: string | null;
  gamer_tag: string | null;
  email: string | null;
  station_id: string;
  station_name: string | null;
  date: string;
  time_slot: string;
  duration_hours: number;
  status: string;
  pass_pin: string | null;
  created_at: string;
  confirm_token: string | null;
};

const HOLD_MINUTES = 30;

function isConflicting(slotA: string, slotB: string): boolean {
  if (slotA === slotB) return true;
  // NIGHT PASS overlaps everything after 8 PM and before 6 AM
  const isNight = (s: string) => s.includes('NIGHT PASS');
  if (isNight(slotA) || isNight(slotB)) {
    const night = isNight(slotA) ? slotA : slotB;
    const other = isNight(slotA) ? slotB : slotA;
    // Night pass runs 10 PM - 6 AM; conflicts with evening/night slots
    const otherStart = other.split(' - ')[0];
    const hour = parseInt(otherStart.split(':')[0], 10);
    const isPm = otherStart.toLowerCase().includes('pm');
    return isPm && hour >= 8;
  }
  return false;
}

export function listBookings(opts?: { stationId?: string; date?: string }) {
  if (opts?.stationId && opts?.date) {
    return db
      .prepare(`SELECT * FROM bookings WHERE station_id = ? AND date = ? AND status != 'cancelled'`)
      .all(opts.stationId, opts.date) as BookingRow[];
  }
  return db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all() as BookingRow[];
}

export function getBookingByToken(token: string) {
  return db.prepare('SELECT * FROM bookings WHERE confirm_token = ?').get(token) as BookingRow | undefined;
}

export function getBookingById(id: string) {
  return db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as BookingRow | undefined;
}

export function confirmBooking(id: string) {
  db.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?").run(id);
  return getBookingById(id);
}

export function cancelBooking(id: string) {
  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
}

export function getBooking(row: BookingRow, stationName?: string) {
  return {
    id: row.id,
    phone: row.phone,
    gamerName: row.gamer_name,
    gamerTag: row.gamer_tag,
    email: row.email,
    stationId: row.station_id,
    stationName: row.station_name || stationName || '',
    date: row.date,
    timeSlot: row.time_slot,
    durationHours: row.duration_hours,
    status: row.status,
    passPin: row.pass_pin,
    createdAt: row.created_at,
    confirmToken: row.confirm_token,
  };
}

export function tryCreateBooking(params: {
  phone: string;
  stationId: string;
  stationName?: string;
  date: string;
  timeSlot: string;
  durationHours?: number;
  gamerName?: string;
  gamerTag?: string;
  email?: string;
}): { ok: true; booking: ReturnType<typeof getBooking> } | { ok: false; error: string } {
  const phone = params.phone.trim();
  const stationId = params.stationId.trim();
  const date = params.date.trim();
  const slot = params.timeSlot.trim();

  // Basic phone validation (Indian mobile: 10 digits)
  const digits = phone.replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
  }

  // Slot must be a known window
  if (!TIME_SLOTS.includes(slot)) {
    return { ok: false, error: 'Choose a valid time window.' };
  }

  // Spam limit: max bookings per phone per day
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayCount = db
    .prepare(`SELECT COUNT(*) AS c FROM bookings WHERE phone = ? AND created_at >= ? AND status != 'cancelled'`)
    .get(phone, todayStart.toISOString()) as { c: number };
  if (todayCount.c >= SPAM_MAX_PER_DAY) {
    return { ok: false, error: `You can book up to ${SPAM_MAX_PER_DAY} slots per day. Please try again tomorrow.` };
  }

  // Conflict check: same station + date, overlapping slot
  const existing = listBookings({ stationId, date });
  const conflict = existing.find((b) => b.status !== 'cancelled' && isConflicting(b.time_slot, slot));
  if (conflict) {
    return { ok: false, error: 'That station is already reserved for this time window. Pick another slot or station.' };
  }

  const id = `AFTR-${Date.now().toString(36).toUpperCase()}`;
  const passPin = Math.floor(1000 + Math.random() * 9000).toString();
  const confirmToken = `ct_${Math.random().toString(36).slice(2, 12)}`;
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO bookings (id, phone, gamer_name, gamer_tag, email, station_id, station_name, date, time_slot, duration_hours, status, pass_pin, created_at, confirm_token)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'held', ?, ?, ?)
  `).run(
    id,
    phone,
    params.gamerName || null,
    params.gamerTag || null,
    params.email || null,
    stationId,
    params.stationName || null,
    date,
    slot,
    params.durationHours || 2,
    passPin,
    createdAt,
    confirmToken,
  );

  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as BookingRow;
  return { ok: true, booking: getBooking(row, params.stationName) };
}

// Expire held bookings older than the hold window (simplified: mark as expired by filtering)
export function expireStaleHolds() {
  const cutoff = new Date(Date.now() - HOLD_MINUTES * 60 * 1000).toISOString();
  db.prepare("UPDATE bookings SET status = 'cancelled' WHERE status = 'held' AND created_at < ?").run(cutoff);
}
