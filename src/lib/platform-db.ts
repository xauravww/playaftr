import { ensureSchema } from '@/lib/db';

let platformSchemaReady: Promise<void> | null = null;

export async function ensurePlatformSchema() {
  const pool = await ensureSchema();
  if (!platformSchemaReady) {
    platformSchemaReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS kitchen_orders (
          id TEXT PRIMARY KEY,
          booking_id TEXT,
          user_id TEXT,
          customer_name TEXT,
          items JSONB NOT NULL,
          total_amount INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          payment_method TEXT DEFAULT 'cash',
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_kitchen_orders_created ON kitchen_orders (created_at DESC);

        CREATE TABLE IF NOT EXISTS coupons (
          id TEXT PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          discount_percent INTEGER NOT NULL,
          min_spend INTEGER DEFAULT 0,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TEXT NOT NULL
        );
        ALTER TABLE coupons ADD COLUMN IF NOT EXISTS id TEXT;
        ALTER TABLE coupons ADD COLUMN IF NOT EXISTS discount_percent INTEGER DEFAULT 0;
        ALTER TABLE coupons ADD COLUMN IF NOT EXISTS min_spend INTEGER DEFAULT 0;
        ALTER TABLE coupons ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
        ALTER TABLE coupons ADD COLUMN IF NOT EXISTS discount_type TEXT;
        ALTER TABLE coupons ADD COLUMN IF NOT EXISTS discount_value INTEGER;
        ALTER TABLE coupons ALTER COLUMN discount_type DROP NOT NULL;
        ALTER TABLE coupons ALTER COLUMN discount_value DROP NOT NULL;
        UPDATE coupons SET id = code WHERE id IS NULL;

        CREATE TABLE IF NOT EXISTS receipts (
          id TEXT PRIMARY KEY,
          booking_id TEXT,
          user_id TEXT,
          customer_name TEXT,
          items JSONB NOT NULL,
          booking_fee_credit INTEGER DEFAULT 0,
          discount_amount INTEGER DEFAULT 0,
          total_amount INTEGER NOT NULL,
          payment_method TEXT NOT NULL,
          staff_id TEXT,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS notifications (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          channel TEXT NOT NULL DEFAULT 'in_app',
          is_read BOOLEAN DEFAULT false,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications (user_id, created_at DESC);

        CREATE TABLE IF NOT EXISTS tournament_registrations (
          id TEXT PRIMARY KEY,
          tournament_id TEXT NOT NULL,
          user_id TEXT NOT NULL,
          gamer_tag TEXT NOT NULL,
          game_title TEXT,
          entry_fee INTEGER DEFAULT 0,
          score INTEGER DEFAULT 0,
          wins INTEGER DEFAULT 0,
          status TEXT DEFAULT 'registered',
          created_at TEXT NOT NULL,
          UNIQUE (tournament_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS reviews (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          gamer_tag TEXT,
          category TEXT NOT NULL DEFAULT 'gaming',
          rating INTEGER NOT NULL,
          comment TEXT,
          photo_url TEXT,
          owner_reply TEXT,
          is_hidden BOOLEAN DEFAULT false,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_reviews_visible ON reviews (is_hidden, created_at DESC);

        CREATE TABLE IF NOT EXISTS staff_logs (
          id TEXT PRIMARY KEY,
          staff_id TEXT NOT NULL,
          staff_name TEXT,
          action TEXT NOT NULL,
          details TEXT,
          ip_address TEXT,
          user_agent TEXT,
          created_at TEXT NOT NULL
        );
        ALTER TABLE staff_logs ADD COLUMN IF NOT EXISTS ip_address TEXT;
        ALTER TABLE staff_logs ADD COLUMN IF NOT EXISTS user_agent TEXT;

        CREATE TABLE IF NOT EXISTS expenses (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          amount INTEGER NOT NULL,
          description TEXT,
          receipt_url TEXT,
          expense_date TEXT NOT NULL,
          created_by TEXT,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_expenses_created ON expenses (created_at DESC);

        CREATE TABLE IF NOT EXISTS equipment (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          condition TEXT NOT NULL DEFAULT 'good',
          warranty_until TEXT,
          repair_cost INTEGER DEFAULT 0,
          notes TEXT,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS waiting_queue (
          id TEXT PRIMARY KEY,
          customer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          station_type TEXT NOT NULL,
          party_size INTEGER DEFAULT 1,
          status TEXT DEFAULT 'waiting',
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_waiting_queue_created ON waiting_queue (created_at DESC);

        CREATE TABLE IF NOT EXISTS lost_and_found (
          id TEXT PRIMARY KEY,
          item_name TEXT NOT NULL,
          description TEXT,
          found_at TEXT NOT NULL,
          status TEXT DEFAULT 'unclaimed',
          claimed_by TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_lost_found_at ON lost_and_found (found_at DESC);

        CREATE TABLE IF NOT EXISTS pricing_rules (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          rule_type TEXT NOT NULL,
          multiplier DOUBLE PRECISION DEFAULT 1,
          flat_price INTEGER,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS staff_shifts (
          id TEXT PRIMARY KEY,
          staff_id TEXT NOT NULL,
          staff_name TEXT,
          date TEXT NOT NULL,
          clock_in TEXT NOT NULL,
          clock_out TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_staff_shifts ON staff_shifts (staff_id, date DESC);
      `)
      .then(() => undefined)
      .catch((error) => {
        // Do not cache a failed migration: retry on the next request instead of
        // failing every platform request for the life of the process.
        platformSchemaReady = null;
        throw error;
      });
  }
  await platformSchemaReady;
  return pool;
}

// --- Phase 1: Profiles, GamerTags, Wallet & RBAC ---

export type UserProfile = {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: 'user' | 'admin';
  permissions: unknown;
  gamer_tag: string | null;
  gender: string | null;
  avatar_url: string | null;
  dob: string | null;
  loyalty_points: number;
  tier: string;
  referral_code: string | null;
  wallet_balance: number;
  is_banned: boolean;
  created_at: string;
};

export type WalletTransaction = {
  id: string;
  user_id: string;
  amount: number;
  type: string;
  reason: string | null;
  staff_id: string | null;
  staff_name: string | null;
  created_at: string;
};

const PROFILE_COLUMNS = `id, email, phone, name, role, permissions, gamer_tag, gender, avatar_url, dob,
  loyalty_points, tier, referral_code, wallet_balance, is_banned, created_at`;

const GAMER_TAG_PATTERN = /^[A-Z0-9_]{3,16}$/;
const GENDERS = ['male', 'female', 'other'] as const;
const MAX_AVATAR_URL_LENGTH = 500;

export function gamerTagError(value: string): string | null {
  const tag = value.trim().toUpperCase();
  if (!tag) return 'Enter a gamer tag.';
  if (!GAMER_TAG_PATTERN.test(tag)) {
    return 'Use 3 to 16 letters, numbers, or underscores.';
  }
  return null;
}

export function phoneError(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  if (!digits) return null;
  if (!/^\d{10}$/.test(digits)) return 'Enter a 10-digit mobile number.';
  return null;
}

export function dobError(value: string): string | null {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Enter the date as YYYY-MM-DD.';
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return 'Enter a real calendar date.';
  }
  if (parsed.getTime() > Date.now()) return 'Date of birth cannot be in the future.';
  return null;
}

function avatarUrlError(value: string): string | null {
  if (!value) return null;
  if (value.length > MAX_AVATAR_URL_LENGTH) return 'Avatar URL is too long.';
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? null : 'Enter an http or https image URL.';
  } catch {
    return 'Enter a valid image URL.';
  }
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const pool = await ensurePlatformSchema();
  const { rows } = await pool.query<UserProfile>(
    `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = $1`,
    [userId],
  );
  return rows[0] ?? null;
}

export async function findUserIdByEmail(email: string): Promise<string | null> {
  const pool = await ensurePlatformSchema();
  const { rows } = await pool.query<{ id: string }>(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1) ORDER BY created_at LIMIT 1',
    [email.trim()],
  );
  return rows[0]?.id ?? null;
}

type ProfileUpdate = {
  name?: string;
  phone?: string;
  gamerTag?: string;
  gender?: string;
  avatarUrl?: string;
  dob?: string;
};

type ProfileResult =
  | { ok: true; user: UserProfile }
  | { ok: false; status: 400 | 409; error: string };

export async function updateUserProfile(userId: string, updates: ProfileUpdate): Promise<ProfileResult> {
  const pool = await ensurePlatformSchema();

  const name = updates.name?.trim();
  if (name !== undefined && (!name || name.length > 80)) {
    return { ok: false, status: 400, error: 'Enter a name of 80 characters or fewer.' };
  }

  const phone = updates.phone?.replace(/\D/g, '');
  const phoneProblem = phone ? phoneError(phone) : null;
  if (phoneProblem) return { ok: false, status: 400, error: phoneProblem };

  const gender = updates.gender?.trim().toLowerCase();
  if (gender !== undefined && gender && !GENDERS.includes(gender as (typeof GENDERS)[number])) {
    return { ok: false, status: 400, error: 'Choose male, female, or other.' };
  }

  const dob = updates.dob?.trim();
  const dobProblem = dob ? dobError(dob) : null;
  if (dobProblem) return { ok: false, status: 400, error: dobProblem };

  const avatarUrl = updates.avatarUrl?.trim();
  const avatarProblem = avatarUrl ? avatarUrlError(avatarUrl) : null;
  if (avatarProblem) return { ok: false, status: 400, error: avatarProblem };

  let gamerTag: string | undefined;
  if (updates.gamerTag !== undefined && updates.gamerTag.trim()) {
    const tagProblem = gamerTagError(updates.gamerTag);
    if (tagProblem) return { ok: false, status: 400, error: tagProblem };
    gamerTag = updates.gamerTag.trim().toUpperCase();
  }

  try {
    const { rows } = await pool.query<UserProfile>(
      `UPDATE users SET
        name = COALESCE($1, name),
        phone = COALESCE($2, phone),
        gamer_tag = COALESCE($3, gamer_tag),
        gender = COALESCE($4, gender),
        avatar_url = COALESCE($5, avatar_url),
        dob = COALESCE($6, dob)
       WHERE id = $7
       RETURNING ${PROFILE_COLUMNS}`,
      [
        name || null,
        phone || null,
        gamerTag ?? null,
        gender || null,
        avatarUrl || null,
        dob || null,
        userId,
      ],
    );
    if (!rows[0]) return { ok: false, status: 400, error: 'Account not found.' };
    return { ok: true, user: rows[0] };
  } catch (error) {
    // Unique violation on gamer_tag, including a concurrent claim between the
    // duplicate check and this update.
    if (error instanceof Error && 'code' in error && error.code === '23505') {
      return { ok: false, status: 409, error: 'Gamer Tag is already taken. Choose another.' };
    }
    throw error;
  }
}

export async function adjustWallet(params: {
  userId: string;
  amount: number; // positive for credit, negative for debit
  type: string;
  reason: string;
  staffId?: string;
  staffName?: string;
}): Promise<{ ok: true; balance: number; transaction: WalletTransaction } | { ok: false; error: string }> {
  if (!Number.isInteger(params.amount) || params.amount === 0) {
    return { ok: false, error: 'Enter a whole, non-zero amount.' };
  }

  const pool = await ensurePlatformSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: userRows } = await client.query<{ wallet_balance: number }>(
      'SELECT wallet_balance FROM users WHERE id = $1 FOR UPDATE',
      [params.userId],
    );
    if (!userRows[0]) {
      await client.query('ROLLBACK');
      return { ok: false, error: 'User not found.' };
    }
    const current = Number(userRows[0].wallet_balance || 0);
    const nextBalance = current + params.amount;
    if (nextBalance < 0) {
      await client.query('ROLLBACK');
      return { ok: false, error: 'Insufficient wallet balance.' };
    }

    await client.query('UPDATE users SET wallet_balance = $1 WHERE id = $2', [nextBalance, params.userId]);
    const txId = `wtx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const createdAt = new Date().toISOString();
    const { rows: txRows } = await client.query<WalletTransaction>(
      `INSERT INTO wallet_transactions (id, user_id, amount, type, reason, staff_id, staff_name, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [txId, params.userId, params.amount, params.type, params.reason, params.staffId || null, params.staffName || null, createdAt],
    );
    await client.query('COMMIT');
    return { ok: true, balance: nextBalance, transaction: txRows[0] };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export function tierForPoints(points: number): string {
  if (points >= 1500) return 'platinum';
  if (points >= 500) return 'gold';
  return 'silver';
}

export async function createNotification(userId: string, title: string, message: string): Promise<void> {
  if (!userId) return;
  const pool = await ensurePlatformSchema();
  const id = `ntf_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  await pool.query(
    'INSERT INTO notifications (id, user_id, title, message, channel, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
    [id, userId, title.slice(0, 120), message.slice(0, 500), 'in_app', new Date().toISOString()],
  );
}

export async function awardLoyaltyPoints(userId: string, points: number, reason: string): Promise<number> {
  const pool = await ensurePlatformSchema();
  const { rows } = await pool.query<{ loyalty_points: number }>(
    'UPDATE users SET loyalty_points = loyalty_points + $2 WHERE id = $1 RETURNING loyalty_points',
    [userId, points],
  );
  const total = Number(rows[0]?.loyalty_points ?? 0);
  if (rows[0]) {
    await pool.query('UPDATE users SET tier = $2 WHERE id = $1', [userId, tierForPoints(total)]);
    await createNotification(userId, 'Loyalty points added', `${reason}: +${points} points. Balance: ${total} points.`);
  }
  return total;
}

export async function redeemLoyaltyPoints(userId: string, points: number): Promise<{ ok: true; balance: number; remainingPoints: number } | { ok: false; error: string }> {
  if (!Number.isInteger(points) || points <= 0 || points % 100 !== 0) {
    return { ok: false, error: 'Redeem in steps of 100 points (100 points = ₹10 wallet credit).' };
  }
  const pool = await ensurePlatformSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query<{ loyalty_points: number }>('SELECT loyalty_points FROM users WHERE id = $1 FOR UPDATE', [userId]);
    if (!rows[0]) {
      await client.query('ROLLBACK');
      return { ok: false, error: 'Account not found.' };
    }
    const current = Number(rows[0].loyalty_points || 0);
    if (current < points) {
      await client.query('ROLLBACK');
      return { ok: false, error: 'Not enough loyalty points.' };
    }
    const remaining = current - points;
    await client.query('UPDATE users SET loyalty_points = $2, tier = $3 WHERE id = $1', [userId, remaining, tierForPoints(remaining)]);
    await client.query('COMMIT');
  } finally {
    client.release();
  }
  const credit = await adjustWallet({ userId, amount: points / 10, type: 'loyalty_redemption', reason: `Loyalty redemption (${points} points)` });
  if (!credit.ok) return { ok: false, error: credit.error };
  await createNotification(userId, 'Points redeemed', `${points} points converted to ₹${points / 10} wallet credit.`);
  const { rows: after } = await pool.query<{ loyalty_points: number }>('SELECT loyalty_points FROM users WHERE id = $1', [userId]);
  return { ok: true, balance: credit.balance, remainingPoints: Number(after[0]?.loyalty_points ?? 0) };
}

export async function listWalletTransactions(userId: string, limit = 50): Promise<WalletTransaction[]> {
  const pool = await ensurePlatformSchema();
  const { rows } = await pool.query<WalletTransaction>(
    'SELECT * FROM wallet_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
    [userId, limit],
  );
  return rows;
}
