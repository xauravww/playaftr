import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { ensurePlatformSchema, gamerTagError, getUserProfile } from '@/lib/platform-db';

const REVIEW_CATEGORIES = ['gaming', 'food', 'staff', 'facility', 'other'] as const;
const KITCHEN_STATUSES = ['pending', 'preparing', 'ready', 'served', 'cancelled'] as const;
const EXPENSE_CATEGORIES = ['rent', 'electricity', 'salary', 'food', 'equipment', 'marketing', 'other'] as const;
const EQUIPMENT_TYPES = ['controller', 'console', 'headset', 'wheel', 'other'] as const;
const EQUIPMENT_CONDITIONS = ['good', 'repair', 'retired'] as const;
const MAX_REVIEWS_PER_DAY = 3;

const ADMIN_TABLES: Record<string, { table: string; orderBy: string }> = {
  kitchen: { table: 'kitchen_orders', orderBy: 'created_at' },
  expenses: { table: 'expenses', orderBy: 'created_at' },
  equipment: { table: 'equipment', orderBy: 'updated_at' },
  queue: { table: 'waiting_queue', orderBy: 'created_at' },
  lost_and_found: { table: 'lost_and_found', orderBy: 'found_at' },
  staff_logs: { table: 'staff_logs', orderBy: 'created_at' },
};

type Payload = Record<string, unknown>;

function text(payload: Payload, key: string, max = 200): string {
  const value = payload[key];
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function wholeNumber(value: unknown): number | null {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isInteger(number) ? number : null;
}

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function GET(req: NextRequest) {
  try {
    const pool = await ensurePlatformSchema();
    const { searchParams } = new URL(req.url);
    const resource = searchParams.get('resource') || 'overview';
    const user = await getSessionUser();

    switch (resource) {
      case 'leaderboard': {
        const game = searchParams.get('game')?.trim();
        const { rows } = game
          ? await pool.query(
              `SELECT gamer_tag, wins, points FROM (
                 SELECT MAX(gamer_tag) AS gamer_tag, SUM(wins)::integer AS wins, SUM(score)::integer AS points
                 FROM tournament_registrations WHERE game_title = $1 AND gamer_tag <> ''
                 GROUP BY user_id
               ) ranked ORDER BY points DESC, wins DESC LIMIT 50`,
              [game],
            )
          : await pool.query(
              `SELECT gamer_tag, wins, points FROM (
                 SELECT MAX(gamer_tag) AS gamer_tag, SUM(wins)::integer AS wins, SUM(score)::integer AS points
                 FROM tournament_registrations WHERE gamer_tag <> ''
                 GROUP BY user_id
               ) ranked ORDER BY points DESC, wins DESC LIMIT 50`,
            );
        return NextResponse.json({ leaderboard: rows });
      }
      case 'reviews': {
        const { rows } = await pool.query(
          `SELECT id, gamer_tag, category, rating, comment, photo_url, owner_reply, created_at
           FROM reviews WHERE is_hidden = false ORDER BY created_at DESC LIMIT 50`,
        );
        return NextResponse.json({ reviews: rows });
      }
      case 'notifications': {
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const { rows } = await pool.query(
          'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
          [user.id],
        );
        return NextResponse.json({ notifications: rows });
      }
      default: {
        const table = ADMIN_TABLES[resource];
        if (!table) {
          return NextResponse.json({ error: 'Unknown resource.' }, { status: 404 });
        }
        if (!user || user.role !== 'admin') {
          return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
        }
        const limit = Math.min(200, Math.max(1, Number(searchParams.get('limit')) || 100));
        const { rows } = await pool.query(
          `SELECT * FROM ${table.table} ORDER BY ${table.orderBy} DESC LIMIT $1`,
          [limit],
        );
        return NextResponse.json({ items: rows });
      }
    }
  } catch (error) {
    console.error('GET /api/platform failed.', error);
    return NextResponse.json({ error: 'Failed to load platform data.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const pool = await ensurePlatformSchema();
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = (await req.json().catch(() => null)) as { action?: unknown; payload?: unknown } | null;
    if (!body || typeof body.action !== 'string') {
      return badRequest('Missing action.');
    }
    const action = body.action;
    const payload: Payload =
      body.payload && typeof body.payload === 'object' ? (body.payload as Payload) : {};
    const now = new Date().toISOString();

    switch (action) {
      case 'createKitchenOrder': {
        const rawItems = Array.isArray(payload.items) ? payload.items : [];
        const items = rawItems.map((entry) => {
          const item = entry && typeof entry === 'object' ? (entry as Payload) : {};
          return {
            name: text(item, 'name', 80),
            quantity: Math.min(50, Math.max(1, wholeNumber(item.quantity) ?? 1)),
            price: Math.max(0, wholeNumber(item.price) ?? 0),
          };
        });
        if (!items.length || items.some((item) => !item.name)) {
          return badRequest('Add at least one menu item.');
        }
        const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const id = newId('kord');
        await pool.query(
          `INSERT INTO kitchen_orders (id, booking_id, user_id, customer_name, items, total_amount, status, payment_method, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7, $8)`,
          [
            id,
            text(payload, 'bookingId', 60) || null,
            user.id,
            text(payload, 'customerName', 80) || user.name,
            JSON.stringify(items),
            totalAmount,
            text(payload, 'paymentMethod', 20) || 'cash',
            now,
          ],
        );
        return NextResponse.json({ ok: true, id, totalAmount }, { status: 201 });
      }
      case 'updateKitchenStatus': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required.' }, { status: 403 });
        const status = text(payload, 'status', 20);
        if (!KITCHEN_STATUSES.includes(status as (typeof KITCHEN_STATUSES)[number])) {
          return badRequest('Choose a valid kitchen status.');
        }
        const { rowCount } = await pool.query('UPDATE kitchen_orders SET status = $1 WHERE id = $2', [
          status,
          text(payload, 'id', 60),
        ]);
        if (!rowCount) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
        return NextResponse.json({ ok: true });
      }
      case 'createReview': {
        const rating = wholeNumber(payload.rating);
        if (rating === null || rating < 1 || rating > 5) {
          return badRequest('Choose a rating from 1 to 5.');
        }
        const comment = text(payload, 'comment', 600);
        if (comment.length < 3) return badRequest('Write a few words about your visit.');
        const category = text(payload, 'category', 20) || 'gaming';
        if (!REVIEW_CATEGORIES.includes(category as (typeof REVIEW_CATEGORIES)[number])) {
          return badRequest('Choose a valid review category.');
        }
        const photoUrl = text(payload, 'photoUrl', 500) || null;
        if (photoUrl && !/^https?:\/\//i.test(photoUrl)) {
          return badRequest('Enter an http or https photo URL.');
        }

        const { rows: recent } = await pool.query<{ count: string }>(
          `SELECT COUNT(*) AS count FROM reviews WHERE user_id = $1 AND created_at >= $2`,
          [user.id, new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()],
        );
        if (Number(recent[0]?.count ?? 0) >= MAX_REVIEWS_PER_DAY) {
          return NextResponse.json(
            { error: 'You have shared a few reviews today. Try again tomorrow.' },
            { status: 429 },
          );
        }

        const profile = await getUserProfile(user.id);
        const gamerTag = profile?.gamer_tag || user.name;
        const tagProblem = gamerTagError(gamerTag);
        if (tagProblem) {
          return badRequest('Set a gamer tag on your account before posting a review.');
        }

        const id = newId('rev');
        const { rows } = await pool.query(
          `INSERT INTO reviews (id, user_id, gamer_tag, category, rating, comment, photo_url, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING id, gamer_tag, category, rating, comment, photo_url, owner_reply, created_at`,
          [id, user.id, gamerTag, category, rating, comment, photoUrl, now],
        );
        return NextResponse.json({ ok: true, review: rows[0] }, { status: 201 });
      }
      case 'registerTournament': {
        const tournamentId = text(payload, 'tournamentId', 60);
        if (!tournamentId) return badRequest('Choose a tournament.');
        const { rows: tournaments } = await pool.query<{ data: { game?: string; entryFee?: string } }>(
          'SELECT data FROM tournaments WHERE id = $1',
          [tournamentId],
        );
        const tournament = tournaments[0]?.data;
        if (!tournament) return NextResponse.json({ error: 'Tournament not found.' }, { status: 404 });

        const profile = await getUserProfile(user.id);
        const gamerTag = profile?.gamer_tag || user.name;
        const tagProblem = gamerTagError(gamerTag);
        if (tagProblem) return badRequest('Set a gamer tag on your account before registering.');

        const entryFee = Number((tournament.entryFee || '').replace(/\D/g, '')) || 0;
        const id = newId('treg');
        const { rowCount } = await pool.query(
          `INSERT INTO tournament_registrations (id, tournament_id, user_id, gamer_tag, game_title, entry_fee, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (tournament_id, user_id) DO NOTHING`,
          [id, tournamentId, user.id, gamerTag, tournament.game || null, entryFee, now],
        );
        if (!rowCount) {
          return NextResponse.json({ error: 'You are already registered for this tournament.' }, { status: 409 });
        }
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addExpense': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required.' }, { status: 403 });
        const category = text(payload, 'category', 30);
        if (!EXPENSE_CATEGORIES.includes(category as (typeof EXPENSE_CATEGORIES)[number])) {
          return badRequest('Choose a valid expense category.');
        }
        const amount = wholeNumber(payload.amount);
        if (amount === null || amount <= 0 || amount > 10000000) {
          return badRequest('Enter an expense amount above ₹0.');
        }
        const id = newId('exp');
        await pool.query(
          `INSERT INTO expenses (id, category, amount, description, expense_date, created_by, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            id,
            category,
            amount,
            text(payload, 'description', 300),
            /^\d{4}-\d{2}-\d{2}$/.test(text(payload, 'expenseDate', 10))
              ? text(payload, 'expenseDate', 10)
              : now.slice(0, 10),
            user.id,
            now,
          ],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addEquipment': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required.' }, { status: 403 });
        const name = text(payload, 'name', 100);
        if (!name) return badRequest('Enter the equipment name.');
        const type = text(payload, 'type', 20);
        if (!EQUIPMENT_TYPES.includes(type as (typeof EQUIPMENT_TYPES)[number])) {
          return badRequest('Choose a valid equipment type.');
        }
        const condition = text(payload, 'condition', 20) || 'good';
        if (!EQUIPMENT_CONDITIONS.includes(condition as (typeof EQUIPMENT_CONDITIONS)[number])) {
          return badRequest('Choose a valid condition.');
        }
        const id = newId('eqp');
        await pool.query(
          `INSERT INTO equipment (id, name, type, condition, warranty_until, repair_cost, notes, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            id,
            name,
            type,
            condition,
            text(payload, 'warrantyUntil', 10) || null,
            Math.max(0, wholeNumber(payload.repairCost) ?? 0),
            text(payload, 'notes', 300),
            now,
          ],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addQueue': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required.' }, { status: 403 });
        const customerName = text(payload, 'customerName', 80);
        const phone = text(payload, 'phone', 20).replace(/\D/g, '');
        const stationType = text(payload, 'stationType', 40);
        if (!customerName) return badRequest('Enter the customer name.');
        if (!/^\d{10}$/.test(phone)) return badRequest('Enter a 10-digit mobile number.');
        if (!stationType) return badRequest('Choose a station type.');
        const partySize = wholeNumber(payload.partySize) ?? 1;
        if (partySize < 1 || partySize > 20) return badRequest('Party size must be between 1 and 20.');
        const id = newId('que');
        await pool.query(
          `INSERT INTO waiting_queue (id, customer_name, phone, station_type, party_size, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, customerName, phone, stationType, partySize, now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addLostFound': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required.' }, { status: 403 });
        const itemName = text(payload, 'itemName', 120);
        if (!itemName) return badRequest('Enter the item name.');
        const id = newId('laf');
        await pool.query(
          `INSERT INTO lost_and_found (id, item_name, description, found_at)
           VALUES ($1, $2, $3, $4)`,
          [id, itemName, text(payload, 'description', 300), now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'markNotificationsRead': {
        await pool.query('UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false', [
          user.id,
        ]);
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    }
  } catch (error) {
    console.error('POST /api/platform failed.', error);
    return NextResponse.json({ error: 'Platform operation failed.' }, { status: 500 });
  }
}
