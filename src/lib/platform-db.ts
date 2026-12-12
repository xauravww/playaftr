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

        CREATE TABLE IF NOT EXISTS coupons (
          code TEXT PRIMARY KEY,
          discount_type TEXT NOT NULL,
          discount_value INTEGER NOT NULL,
          min_spend INTEGER DEFAULT 0,
          active BOOLEAN DEFAULT true,
          created_at TEXT NOT NULL
        );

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

        CREATE TABLE IF NOT EXISTS staff_logs (
          id TEXT PRIMARY KEY,
          staff_id TEXT NOT NULL,
          staff_name TEXT,
          action TEXT NOT NULL,
          details TEXT,
          created_at TEXT NOT NULL
        );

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

        CREATE TABLE IF NOT EXISTS lost_and_found (
          id TEXT PRIMARY KEY,
          item_name TEXT NOT NULL,
          description TEXT,
          found_at TEXT NOT NULL,
          status TEXT DEFAULT 'unclaimed',
          claimed_by TEXT
        );
      `)
      .then(() => undefined);
  }
  await platformSchemaReady;
  return pool;
}

// --- Phase 1: Profiles, GamerTags, Wallet & RBAC ---

export async function getUserProfile(userId: string) {
  const pool = await ensurePlatformSchema();
  const { rows } = await pool.query(
    `SELECT id, email, phone, name, role, permissions, gamer_tag, gender, avatar_url, dob, loyalty_points, tier, referral_code, wallet_balance, is_banned, created_at
     FROM users WHERE id = $1`,
    [userId],
  );
  return rows[0] || null;
}

export async function updateUserProfile(
  userId: string,
  updates: {
    name?: string;
    phone?: string;
    gamerTag?: string;
    gender?: string;
    avatarUrl?: string;
    dob?: string;
  },
): Promise<{ ok: true; user: any } | { ok: false; error: string }> {
  const pool = await ensurePlatformSchema();
  if (updates.gamerTag) {
    const tag = updates.gamerTag.trim().toUpperCase();
    const { rows: dup } = await pool.query(
      'SELECT id FROM users WHERE UPPER(gamer_tag) = $1 AND id != $2',
      [tag, userId],
    );
    if (dup.length > 0) {
      return { ok: false, error: 'Gamer Tag is already taken. Choose another.' };
    }
    updates.gamerTag = tag;
  }

  const { rows } = await pool.query(
    `UPDATE users SET
      name = COALESCE($1, name),
      phone = COALESCE($2, phone),
      gamer_tag = COALESCE($3, gamer_tag),
      gender = COALESCE($4, gender),
      avatar_url = COALESCE($5, avatar_url),
      dob = COALESCE($6, dob)
     WHERE id = $7
     RETURNING id, email, phone, name, role, permissions, gamer_tag, gender, avatar_url, dob, loyalty_points, tier, referral_code, wallet_balance`,
    [
      updates.name ?? null,
      updates.phone ?? null,
      updates.gamerTag ?? null,
      updates.gender ?? null,
      updates.avatarUrl ?? null,
      updates.dob ?? null,
      userId,
    ],
  );
  return { ok: true, user: rows[0] };
}

export async function adjustWallet(params: {
  userId: string;
  amount: number; // positive for credit, negative for debit
  type: string;
  reason: string;
  staffId?: string;
  staffName?: string;
}): Promise<{ ok: true; balance: number; transaction: any } | { ok: false; error: string }> {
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
    const { rows: txRows } = await client.query(
      `INSERT INTO wallet_transactions (id, user_id, amount, type, reason, staff_id, staff_name, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [txId, params.userId, params.amount, params.type, params.reason, params.staffId || null, params.staffName || null, createdAt],
    );
    await client.query('COMMIT');
    return { ok: true, balance: nextBalance, transaction: txRows[0] };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function listWalletTransactions(userId: string) {
  const pool = await ensurePlatformSchema();
  const { rows } = await pool.query(
    'SELECT * FROM wallet_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [userId],
  );
  return rows;
}
