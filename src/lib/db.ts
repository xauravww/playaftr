import { Pool } from 'pg';
import {
  TIME_SLOTS,
  SPAM_MAX_PER_DAY,
  OPEN_MINUTES,
  CLOSE_MINUTES,
  getBookingRange,
  rangesOverlap,
} from '@/lib/slots';
import type { GamingStation, Game, FoodItem, Tournament, Reservation } from '@/types';

const globalForPg = globalThis as unknown as { pgPool?: Pool; pgSchemaReady?: Promise<void> };

function getPool(): Pool {
  if (!globalForPg.pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not set.');
    }
    globalForPg.pgPool = new Pool({ connectionString });
  }
  return globalForPg.pgPool;
}

export async function ensureSchema(): Promise<Pool> {
  const pool = getPool();
  if (!globalForPg.pgSchemaReady) {
    globalForPg.pgSchemaReady = pool
      .query(`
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
          duration_hours DOUBLE PRECISION DEFAULT 2,
          status TEXT NOT NULL DEFAULT 'confirmed',
          pass_pin TEXT,
          created_at TEXT NOT NULL,
          confirm_token TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_bookings_slot ON bookings (station_id, date, time_slot);
        CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings (phone, created_at);

        ALTER TABLE bookings ALTER COLUMN duration_hours TYPE DOUBLE PRECISION;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS player_count INTEGER DEFAULT 1;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS booking_fee INTEGER DEFAULT 49;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS session_started_at TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS session_paused_at TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS session_ended_at TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_method TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS receipt_id TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS user_id TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS food_items JSONB DEFAULT '[]';
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS discount_amount INTEGER DEFAULT 0;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS special_requests TEXT;
        CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id, created_at DESC);

        CREATE TABLE IF NOT EXISTS stations (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS games (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS food_items (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS tournaments (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL
        );

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          phone TEXT,
          name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          created_at TEXT NOT NULL
        );
        ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT UNIQUE;
        ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions JSONB DEFAULT '[]';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS gamer_tag TEXT UNIQUE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS gender TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS dob TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT UNIQUE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS loyalty_points INTEGER DEFAULT 0;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'silver';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT false;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS wallet_balance INTEGER DEFAULT 0;
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_gamer_tag ON users (gamer_tag) WHERE gamer_tag IS NOT NULL;
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users (referral_code) WHERE referral_code IS NOT NULL;

        CREATE TABLE IF NOT EXISTS wallet_transactions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          amount INTEGER NOT NULL,
          type TEXT NOT NULL,
          reason TEXT,
          staff_id TEXT,
          staff_name TEXT,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_wallet_tx_user ON wallet_transactions (user_id, created_at DESC);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 0;

        CREATE TABLE IF NOT EXISTS mobile_otps (
          phone TEXT PRIMARY KEY,
          code_hash TEXT NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS password_resets (
          user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          token_hash TEXT NOT NULL UNIQUE,
          requested_at TIMESTAMPTZ NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL
        );
      `)
      .then(() => undefined)
      .catch((error) => {
        // Retry the migration on the next request instead of caching a failure
        // for the life of the process.
        globalForPg.pgSchemaReady = undefined;
        throw error;
      });
  }
  await globalForPg.pgSchemaReady;
  return pool;
}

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
  status: Reservation['status'];
  pass_pin: string | null;
  created_at: string;
  confirm_token: string | null;
  player_count?: number | null;
  booking_fee?: number | null;
  session_started_at?: string | null;
  session_paused_at?: string | null;
  session_ended_at?: string | null;
  payment_method?: string | null;
  receipt_id?: string | null;
  user_id?: string | null;
  food_items?: unknown;
  discount_amount?: number | null;
  special_requests?: string | null;
};

const HOLD_MINUTES = 30;

function isConflicting(
  slotA: string,
  durationA: number,
  slotB: string,
  durationB: number,
): boolean {
  const rangeA = getBookingRange(slotA, durationA);
  const rangeB = getBookingRange(slotB, durationB);
  if (!rangeA || !rangeB) return slotA === slotB;
  return rangesOverlap(rangeA, rangeB);
}

export async function listBookings(opts?: { stationId?: string; date?: string }): Promise<BookingRow[]> {
  const pool = await ensureSchema();
  if (opts?.stationId && opts?.date) {
    const { rows } = await pool.query<BookingRow>(
      `SELECT * FROM bookings WHERE station_id = $1 AND date = $2 AND status != 'cancelled'`,
      [opts.stationId, opts.date],
    );
    return rows;
  }
  const { rows } = await pool.query<BookingRow>('SELECT * FROM bookings ORDER BY created_at DESC');
  return rows;
}

export async function getBookingByToken(token: string): Promise<BookingRow | undefined> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<BookingRow>('SELECT * FROM bookings WHERE confirm_token = $1', [token]);
  return rows[0];
}

export async function getBookingById(id: string): Promise<BookingRow | undefined> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<BookingRow>('SELECT * FROM bookings WHERE id = $1', [id]);
  return rows[0];
}

export async function confirmBooking(id: string): Promise<BookingRow | undefined> {
  const pool = await ensureSchema();
  await pool.query("UPDATE bookings SET status = 'confirmed' WHERE id = $1", [id]);
  return getBookingById(id);
}

export async function cancelBooking(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = $1", [id]);
}

export async function updateBookingStatusById(id: string, status: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('UPDATE bookings SET status = $1 WHERE id = $2', [status, id]);
}

export type SessionAction = 'start' | 'pause' | 'resume' | 'extend' | 'end';

export async function applySessionAction(
  id: string,
  action: SessionAction,
  extendHours?: number,
): Promise<{ ok: true; booking: BookingRow } | { ok: false; error: string }> {
  const pool = await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`session:${id}`]);
    const { rows } = await client.query<BookingRow>('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [id]);
    const booking = rows[0];
    if (!booking) {
      await client.query('ROLLBACK');
      return { ok: false, error: 'Booking not found.' };
    }
    const now = new Date().toISOString();

    if (action === 'start') {
      if (booking.status !== 'held' && booking.status !== 'confirmed') {
        await client.query('ROLLBACK');
        return { ok: false, error: 'Only a waiting booking can be started.' };
      }
      await client.query(
        "UPDATE bookings SET status = 'active', session_started_at = $2, session_paused_at = NULL WHERE id = $1",
        [id, now],
      );
    } else if (action === 'pause') {
      if (booking.status !== 'active' || booking.session_paused_at) {
        await client.query('ROLLBACK');
        return { ok: false, error: 'Session is not running.' };
      }
      await client.query('UPDATE bookings SET session_paused_at = $2 WHERE id = $1', [id, now]);
    } else if (action === 'resume') {
      if (booking.status !== 'active' || !booking.session_paused_at) {
        await client.query('ROLLBACK');
        return { ok: false, error: 'Session is not paused.' };
      }
      const pausedMinutes = Math.max(0, Math.round((Date.parse(now) - Date.parse(booking.session_paused_at)) / 60000));
      const extraHours = Math.round((pausedMinutes / 60) * 100) / 100;
      await client.query(
        'UPDATE bookings SET session_paused_at = NULL, duration_hours = duration_hours + $2 WHERE id = $1',
        [id, extraHours],
      );
    } else if (action === 'extend') {
      const add = extendHours ?? 0;
      if (!Number.isFinite(add) || add < 0.5 || Math.round(add * 2) !== add * 2 || add > 8) {
        await client.query('ROLLBACK');
        return { ok: false, error: 'Extension must be 0.5 to 8 hours in 30-minute steps.' };
      }
      if (booking.status !== 'active' && booking.status !== 'confirmed' && booking.status !== 'held') {
        await client.query('ROLLBACK');
        return { ok: false, error: 'This booking cannot be extended.' };
      }
      const newDuration = (booking.duration_hours || 2) + add;
      const range = getBookingRange(booking.time_slot, newDuration);
      if (!range || range.end > CLOSE_MINUTES) {
        await client.query('ROLLBACK');
        return { ok: false, error: 'Extension must end by closing time (11:30 PM).' };
      }
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`${booking.station_id}:${booking.date}`]);
      const { rows: existing } = await client.query<BookingRow>(
        "SELECT * FROM bookings WHERE station_id = $1 AND date = $2 AND status != 'cancelled' AND id != $3",
        [booking.station_id, booking.date, id],
      );
      const conflict = existing.some((other) => isConflicting(other.time_slot, other.duration_hours || 2, booking.time_slot, newDuration));
      if (conflict) {
        await client.query('ROLLBACK');
        return { ok: false, error: 'That extension clashes with another booking on this station.' };
      }
      await client.query('UPDATE bookings SET duration_hours = $2 WHERE id = $1', [id, newDuration]);
    } else if (action === 'end') {
      if (booking.status === 'completed' || booking.status === 'cancelled') {
        await client.query('ROLLBACK');
        return { ok: false, error: 'This session has already ended.' };
      }
      await client.query(
        "UPDATE bookings SET status = 'completed', session_paused_at = NULL, session_ended_at = $2 WHERE id = $1",
        [id, now],
      );
    }

    const { rows: updated } = await client.query<BookingRow>('SELECT * FROM bookings WHERE id = $1', [id]);
    await client.query('COMMIT');
    return { ok: true, booking: updated[0] };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export function getBooking(row: BookingRow, stationName?: string): Reservation {
  return {
    id: row.id,
    phone: row.phone,
    gamerName: row.gamer_name,
    gamerTag: row.gamer_tag,
    stationId: row.station_id,
    stationName: row.station_name || stationName || '',
    date: row.date,
    timeSlot: row.time_slot,
    durationHours: row.duration_hours,
    status: row.status,
    passPin: row.pass_pin,
    createdAt: row.created_at,
    playerCount: row.player_count ?? 1,
    bookingFee: row.booking_fee ?? 49 * (row.player_count ?? 1),
    sessionStartedAt: row.session_started_at ?? null,
    sessionPausedAt: row.session_paused_at ?? null,
    sessionEndedAt: row.session_ended_at ?? null,
    paymentMethod: row.payment_method ?? null,
    receiptId: row.receipt_id ?? null,
    userId: row.user_id ?? null,
    foodItems: Array.isArray(row.food_items) ? (row.food_items as { id: string; name: string; price: number; quantity: number }[]) : [],
    discountAmount: Number(row.discount_amount ?? 0),
    specialRequests: row.special_requests ?? null,
  };
}

export const BOOKING_FEE_PER_PLAYER = 49;

export type BusinessSettings = {
  bookingsDisabled?: boolean;
  holidays?: string[];
  days?: Record<string, { open?: string; close?: string; closed?: boolean }>;
};

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{ value: unknown }>(
    "SELECT value FROM site_settings WHERE key = 'businessSettings'",
  );
  const value = rows[0]?.value;
  return value && typeof value === 'object' ? (value as BusinessSettings) : {};
}

function minutesFromHHMM(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

// Returns an error string when the cafe settings block this date/time, else null.
export async function businessSettingsBlock(date: string, startMinutes: number, endMinutes: number): Promise<string | null> {
  let settings: BusinessSettings;
  try {
    settings = await getBusinessSettings();
  } catch {
    return null;
  }
  if (settings.bookingsDisabled) return 'Bookings are temporarily disabled. Please call the cafe to check.';
  if ((settings.holidays ?? []).includes(date)) return 'The cafe is closed on this date (holiday).';
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isNaN(parsed.getTime())) {
    const weekdayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const day = settings.days?.[weekdayKeys[parsed.getUTCDay()]];
    if (day?.closed) return 'The cafe is closed on this day of the week.';
    const open = minutesFromHHMM(day?.open) ?? OPEN_MINUTES;
    const close = minutesFromHHMM(day?.close) ?? CLOSE_MINUTES;
    if (startMinutes < open || endMinutes > close) return 'Bookings must fit within opening hours for this day.';
  }
  return null;
}

export async function tryCreateBooking(params: {
  phone: string;
  stationId: string;
  stationName?: string;
  date: string;
  timeSlot: string;
  durationHours?: number;
  gamerName?: string;
  gamerTag?: string;
  email?: string;
  userId?: string;
  playerCount?: number;
  walkIn?: boolean;
  reserve?: boolean;
  foodItems?: { id: string; name: string; price: number; quantity: number }[];
  discountAmount?: number;
  specialRequests?: string;
}): Promise<{ ok: true; booking: ReturnType<typeof getBooking> } | { ok: false; error: string }> {
  const pool = await ensureSchema();
  const phone = params.phone.trim();
  const stationId = params.stationId.trim();
  const date = params.date.trim();
  const slot = params.timeSlot.trim();

  // Basic phone validation (Indian mobile: 10 digits)
  const digits = phone.replace(/\D/g, '');
  if (!/^\d{10}$/.test(digits)) {
    return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
  }

  // Slot must be a known 30-min start time and duration a positive multiple of 0.5h within closing time
  const durationHours = params.durationHours ?? 2;
  if (durationHours < 0.5 || Math.round(durationHours * 2) !== durationHours * 2) {
    return { ok: false, error: 'Duration must be in 30-minute (0.5 hr) steps.' };
  }
  const requestedRange = getBookingRange(slot, durationHours);
  if (
    (!params.walkIn && !TIME_SLOTS.includes(slot)) ||
    !requestedRange ||
    requestedRange.start < OPEN_MINUTES ||
    requestedRange.end > CLOSE_MINUTES
  ) {
    return { ok: false, error: 'Choose a valid time window within 10:30 AM to 11:30 PM.' };
  }

  const playerCount = Number.isInteger(params.playerCount) && (params.playerCount as number) >= 1 && (params.playerCount as number) <= 10
    ? (params.playerCount as number)
    : 1;
  const bookingFee = BOOKING_FEE_PER_PLAYER * playerCount;

  if (!params.walkIn) {
    const block = await businessSettingsBlock(date, requestedRange.start, requestedRange.end);
    if (block) return { ok: false, error: block };
  }

  const id = `AFTR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  const passPin = Math.floor(1000 + Math.random() * 9000).toString();
  const confirmToken = `ct_${Math.random().toString(36).slice(2, 12)}`;
  const createdAt = new Date().toISOString();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Serialize concurrent booking attempts for the same station + date
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`${stationId}:${date}`]);

    let stationName = params.stationName;
    if (params.walkIn || params.reserve) {
      const { rows } = await client.query<{ data: GamingStation }>('SELECT data FROM stations WHERE id = $1', [stationId]);
      const station = rows[0]?.data;
      if (!station || station.status === 'maintenance' || (params.walkIn && station.status !== 'available')) {
        await client.query('ROLLBACK');
        return { ok: false, error: 'That station is no longer available. Choose another station.' };
      }
      stationName = station.name;
    }

    // Spam limit: max bookings per phone per day
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const { rows: countRows } = await client.query<{ c: string }>(
      `SELECT COUNT(*) AS c FROM bookings WHERE phone = $1 AND created_at >= $2 AND status != 'cancelled'`,
      [phone, todayStart.toISOString()],
    );
    if (Number(countRows[0]?.c ?? 0) >= SPAM_MAX_PER_DAY) {
      await client.query('ROLLBACK');
      return { ok: false, error: `You can book up to ${SPAM_MAX_PER_DAY} slots per day. Please try again tomorrow.` };
    }

    // Conflict check: same station + date, overlapping continuous range
    const { rows: existing } = await client.query<BookingRow>(
      `SELECT * FROM bookings WHERE station_id = $1 AND date = $2 AND status != 'cancelled'`,
      [stationId, date],
    );
    const conflict = existing.find((b) => (
      (params.walkIn && b.status === 'active') || isConflicting(b.time_slot, b.duration_hours || 2, slot, durationHours)
    ));
    if (conflict) {
      await client.query('ROLLBACK');
      return { ok: false, error: 'That station is already reserved during this time. Pick another slot or duration.' };
    }

    const { rows } = await client.query<BookingRow>(
      `INSERT INTO bookings (id, phone, gamer_name, gamer_tag, email, user_id, station_id, station_name, date, time_slot, duration_hours, player_count, booking_fee, status, pass_pin, created_at, confirm_token, session_started_at, food_items, discount_amount, special_requests)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
       RETURNING *`,
      [
        id,
        phone,
        params.gamerName || null,
        params.gamerTag || null,
        params.email || null,
        params.userId || null,
        stationId,
        stationName || null,
        date,
        slot,
        durationHours,
        playerCount,
        bookingFee,
        params.walkIn ? 'active' : params.reserve ? 'confirmed' : 'held',
        passPin,
        createdAt,
        confirmToken,
        params.walkIn ? createdAt : null,
        JSON.stringify(params.foodItems ?? []),
        Math.max(0, Math.round(params.discountAmount ?? 0)),
        params.specialRequests || null,
      ],
    );

    await client.query('COMMIT');
    return { ok: true, booking: getBooking(rows[0], stationName) };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// Expire held bookings older than the hold window
export async function expireStaleHolds(): Promise<void> {
  const pool = await ensureSchema();
  const cutoff = new Date(Date.now() - HOLD_MINUTES * 60 * 1000).toISOString();
  await pool.query("UPDATE bookings SET status = 'cancelled' WHERE status = 'held' AND created_at < $1", [cutoff]);
}

// --- Dynamic Cafe Data (Stations, Games, Food Menu, Tournaments, Settings) ---

export async function getCafeData() {
  const pool = await ensureSchema();
  const [stationsRes, gamesRes, foodRes, tournamentsRes, settingsRes] = await Promise.all([
    pool.query<{ data: GamingStation }>('SELECT data FROM stations ORDER BY sort_order ASC, id ASC'),
    pool.query<{ data: Game }>('SELECT data FROM games ORDER BY sort_order ASC, id ASC'),
    pool.query<{ data: FoodItem }>('SELECT data FROM food_items ORDER BY sort_order ASC, id ASC'),
    pool.query<{ data: Tournament }>('SELECT data FROM tournaments ORDER BY sort_order ASC, id ASC'),
    pool.query<{ key: string; value: unknown }>('SELECT key, value FROM site_settings'),
  ]);

  const settings: Record<string, unknown> = {};
  for (const row of settingsRes.rows) {
    settings[row.key] = row.value;
  }

  return {
    stations: stationsRes.rows.map((r) => r.data),
    games: gamesRes.rows.map((r) => r.data),
    foodMenu: foodRes.rows.map((r) => r.data),
    tournaments: tournamentsRes.rows.map((r) => r.data),
    settings,
  };
}

export async function seedCafeDataIfEmpty(defaults: {
  stations: GamingStation[];
  games: Game[];
  foodMenu: FoodItem[];
  tournaments: Tournament[];
  announcementText?: string;
}): Promise<void> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{ c: string }>('SELECT COUNT(*) AS c FROM stations');
  if (Number(rows[0]?.c ?? 0) > 0) return;

  for (let i = 0; i < defaults.stations.length; i++) {
    const s = defaults.stations[i];
    await pool.query('INSERT INTO stations (id, data, sort_order) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [
      s.id,
      JSON.stringify(s),
      i,
    ]);
  }
  for (let i = 0; i < defaults.games.length; i++) {
    const g = defaults.games[i];
    await pool.query('INSERT INTO games (id, data, sort_order) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [
      g.id,
      JSON.stringify(g),
      i,
    ]);
  }
  for (let i = 0; i < defaults.foodMenu.length; i++) {
    const f = defaults.foodMenu[i];
    await pool.query('INSERT INTO food_items (id, data, sort_order) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [
      f.id,
      JSON.stringify(f),
      i,
    ]);
  }
  for (let i = 0; i < defaults.tournaments.length; i++) {
    const t = defaults.tournaments[i];
    await pool.query('INSERT INTO tournaments (id, data, sort_order) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING', [
      t.id,
      JSON.stringify(t),
      i,
    ]);
  }
  if (defaults.announcementText !== undefined) {
    await pool.query(
      'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
      ['announcementText', JSON.stringify(defaults.announcementText)],
    );
  }
}

export async function upsertStation(station: GamingStation): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO stations (id, data) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
    [station.id, JSON.stringify(station)],
  );
}

export async function deleteStationById(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM stations WHERE id = $1', [id]);
}

export async function upsertGame(game: Game): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO games (id, data) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
    [game.id, JSON.stringify(game)],
  );
}

export async function deleteGameById(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM games WHERE id = $1', [id]);
}

export async function upsertFoodItem(item: FoodItem): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO food_items (id, data) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
    [item.id, JSON.stringify(item)],
  );
}

export async function deleteFoodItemById(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM food_items WHERE id = $1', [id]);
}

export async function upsertTournament(tournament: Tournament): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO tournaments (id, data) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`,
    [tournament.id, JSON.stringify(tournament)],
  );
}

export async function deleteTournamentById(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM tournaments WHERE id = $1', [id]);
}

export async function setSiteSetting(key: string, value: unknown): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    `INSERT INTO site_settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)],
  );
}

// --- Users ---

export type UserRow = {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  password_hash: string;
  role: 'user' | 'admin' | 'owner';
  session_version: number;
  created_at: string;
};

export type UserSessionRow = Pick<UserRow, 'id' | 'email' | 'phone' | 'name' | 'role' | 'session_version'> & {
  permissions?: unknown;
  is_banned?: boolean;
};

export async function findUserSession(id: string): Promise<UserSessionRow | undefined> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<UserSessionRow>(
    'SELECT id, email, phone, name, role, session_version, permissions, is_banned FROM users WHERE id = $1 AND email IS NOT NULL',
    [id],
  );
  return rows[0];
}

export function makeReferralCode(): string {
  return `AFTR${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function findUserByPhone(phone: string): Promise<UserRow | undefined> {
  const pool = await ensureSchema();
  const digits = phone.replace(/\D/g, '');
  const { rows } = await pool.query<UserRow>('SELECT * FROM users WHERE phone = $1 ORDER BY created_at LIMIT 1', [digits]);
  return rows[0];
}

export async function findUserIdByReferralCode(code: string): Promise<string | null> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<{ id: string }>(
    'SELECT id FROM users WHERE UPPER(referral_code) = UPPER($1) LIMIT 1',
    [code.trim()],
  );
  return rows[0]?.id ?? null;
}

export async function createMobileUser(params: {
  phone: string;
  name: string;
  referredBy?: string | null;
}): Promise<UserRow> {
  const pool = await ensureSchema();
  const digits = params.phone.replace(/\D/g, '');
  const id = `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = new Date().toISOString();
  const { rows } = await pool.query<UserRow>(
    `INSERT INTO users (id, email, phone, name, password_hash, role, referral_code, referred_by, created_at)
     VALUES ($1, $2, $3, $4, 'MOBILE_OTP_ONLY', 'user', $5, $6, $7)
     RETURNING *`,
    [id, `${digits}@mobile.playaftr.local`, digits, params.name, makeReferralCode(), params.referredBy ?? null, createdAt],
  );
  return rows[0];
}

export async function findOrLinkGoogleUser(params: {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}): Promise<UserRow> {
  const pool = await ensureSchema();
  const byGoogle = await pool.query<UserRow>('SELECT * FROM users WHERE google_id = $1 LIMIT 1', [params.googleId]);
  if (byGoogle.rows[0]) {
    return byGoogle.rows[0];
  }

  const byEmail = await findUserByEmail(params.email);
  if (byEmail) {
    await pool.query(
      'UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2) WHERE id = $3',
      [params.googleId, params.avatarUrl || null, byEmail.id],
    );
    return byEmail;
  }

  const id = `usr_${Date.now().toString(36)}_${crypto.randomUUID().slice(0, 6)}`;
  const createdAt = new Date().toISOString();
  await pool.query(
    `INSERT INTO users (id, email, name, password_hash, role, google_id, avatar_url, referral_code, created_at)
     VALUES ($1, $2, $3, $4, 'user', $5, $6, $7, $8)`,
    [id, params.email, params.name, 'GOOGLE_OAUTH_ONLY', params.googleId, params.avatarUrl || null, makeReferralCode(), createdAt],
  );
  return {
    id,
    email: params.email,
    name: params.name,
    password_hash: 'GOOGLE_OAUTH_ONLY',
    role: 'user',
    phone: null,
    session_version: 1,
    created_at: createdAt,
  };
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const pool = await ensureSchema();
  const { rows } = await pool.query<UserRow>('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email.trim()]);
  return rows[0];
}

export async function createUser(params: {
  email: string;
  phone?: string;
  name: string;
  passwordHash: string;
  role?: 'user' | 'admin' | 'owner';
  referredBy?: string | null;
}): Promise<UserRow> {
  const pool = await ensureSchema();
  const id = `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = new Date().toISOString();
  const { rows } = await pool.query<UserRow>(
    `INSERT INTO users (id, email, phone, name, password_hash, role, referral_code, referred_by, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [id, params.email.trim().toLowerCase(), params.phone || null, params.name, params.passwordHash, params.role || 'user', makeReferralCode(), params.referredBy ?? null, createdAt],
  );
  return rows[0];
}

export async function issuePasswordReset(email: string, tokenHash: string, minutes: number) {
  const pool = await ensureSchema();
  const { rows } = await pool.query<Pick<UserRow, 'email' | 'role'>>(
    `WITH account AS (
       SELECT id, email, role FROM users WHERE LOWER(email) = $1 ORDER BY id LIMIT 1
     ), issued AS (
       INSERT INTO password_resets (user_id, token_hash, requested_at, expires_at)
       SELECT id, $2, NOW(), NOW() + make_interval(mins => $3::integer) FROM account
       ON CONFLICT (user_id) DO UPDATE SET token_hash = EXCLUDED.token_hash,
         requested_at = EXCLUDED.requested_at, expires_at = EXCLUDED.expires_at
       WHERE password_resets.requested_at <= NOW() - INTERVAL '1 minute'
       RETURNING user_id
     )
     SELECT email, role FROM account JOIN issued ON account.id = issued.user_id`,
    [email, tokenHash, minutes],
  );
  return rows[0];
}

export async function hasValidPasswordReset(tokenHash: string) {
  const pool = await ensureSchema();
  const { rowCount } = await pool.query('SELECT 1 FROM password_resets WHERE token_hash = $1 AND expires_at > NOW()', [tokenHash]);
  return rowCount === 1;
}

export async function consumePasswordReset(tokenHash: string, passwordHash: string) {
  const pool = await ensureSchema();
  const { rowCount } = await pool.query(
    `WITH consumed AS (
       DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > NOW() RETURNING user_id
     )
     UPDATE users SET password_hash = $2, session_version = session_version + 1
     FROM consumed WHERE users.id = consumed.user_id`,
    [tokenHash, passwordHash],
  );
  return rowCount === 1;
}
