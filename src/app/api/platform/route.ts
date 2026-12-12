import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { hasPermission, isOwner } from '@/lib/rbac';
import { getBusinessSettings, type BusinessSettings } from '@/lib/db';
import { getCafeClock } from '@/lib/slots';
import {
  adjustWallet,
  awardLoyaltyPoints,
  createNotification,
  ensurePlatformSchema,
  gamerTagError,
  getUserProfile,
  redeemLoyaltyPoints,
} from '@/lib/platform-db';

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
  pricing_rules: { table: 'pricing_rules', orderBy: 'created_at' },
  coupons: { table: 'coupons', orderBy: 'created_at' },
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

type SessionLike = { id: string; role: string } | null;
function isStaffSelf(user: SessionLike): boolean {
  return Boolean(user && (user!.role === 'admin' || user!.role === 'owner'));
}

function forbidden(message = 'Admin access required.') {
  return NextResponse.json({ error: message }, { status: 403 });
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
        const period = searchParams.get('period')?.trim();
        const since = period === 'week'
          ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
          : period === 'month'
            ? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
            : null;
        const conditions: string[] = ["gamer_tag <> ''"];
        const values: unknown[] = [];
        if (game) { values.push(game); conditions.push(`game_title = $${values.length}`); }
        if (since) { values.push(since); conditions.push(`created_at >= $${values.length}`); }
        const { rows } = await pool.query(
          `SELECT gamer_tag, wins, points FROM (
             SELECT MAX(gamer_tag) AS gamer_tag, SUM(wins)::integer AS wins, SUM(score)::integer AS points
             FROM tournament_registrations WHERE ${conditions.join(' AND ')}
             GROUP BY user_id
           ) ranked ORDER BY points DESC, wins DESC LIMIT 50`,
          values,
        );
        return NextResponse.json({ leaderboard: rows, period: period || 'all' });
      }
      case 'reviews': {
        const wantAll = searchParams.get('admin') === 'true';
        if (wantAll && !hasPermission(user, 'operations:view')) {
          return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
        }
        const { rows } = await pool.query(
          `SELECT id, user_id, gamer_tag, category, rating, comment, photo_url, owner_reply, is_hidden, created_at
           FROM reviews ${wantAll ? '' : 'WHERE is_hidden = false'} ORDER BY created_at DESC LIMIT 100`,
        );
        return NextResponse.json({ reviews: rows });
      }
      case 'receipts': {
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const all = searchParams.get('all') === 'true';
        if (all && !hasPermission(user, 'operations:view')) {
          return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
        }
        const { rows } = all
          ? await pool.query('SELECT * FROM receipts ORDER BY created_at DESC LIMIT 100')
          : await pool.query('SELECT * FROM receipts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50', [user.id]);
        return NextResponse.json({ receipts: rows });
      }
      case 'business-status': {
        const settings: BusinessSettings = await getBusinessSettings().catch((): BusinessSettings => ({}));
        const clock = getCafeClock();
        const weekdayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        const dayIndex = new Date(`${clock.date}T00:00:00Z`).getUTCDay();
        const day = settings.days?.[weekdayKeys[dayIndex]];
        const isHoliday = (settings.holidays ?? []).includes(clock.date);
        const closed = Boolean(settings.bookingsDisabled || isHoliday || day?.closed);
        let openNow = !closed;
        if (day?.open && day?.close) {
          const toMin = (v: string) => { const [h, m] = v.split(':').map(Number); return h * 60 + m; };
          openNow = openNow && clock.minutes >= toMin(day.open) && clock.minutes < toMin(day.close);
        }
        return NextResponse.json({ open: openNow, closed, bookingsDisabled: Boolean(settings.bookingsDisabled), isHoliday, date: clock.date });
      }
      case 'overview': {
        if (!hasPermission(user, 'operations:view')) {
          return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
        }
        const dayAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
        const [revToday, rev7, rev30, expenses30, foodSales, bookingsToday, gamingHours, newUsers, payBreakdown, topFood, stationUse] = await Promise.all([
          pool.query<{ total: string }>("SELECT COALESCE(SUM(total_amount),0) AS total FROM receipts WHERE created_at >= $1", [dayAgo(1).slice(0, 10)]),
          pool.query<{ total: string }>('SELECT COALESCE(SUM(total_amount),0) AS total FROM receipts WHERE created_at >= $1', [dayAgo(7)]),
          pool.query<{ total: string }>('SELECT COALESCE(SUM(total_amount),0) AS total FROM receipts WHERE created_at >= $1', [dayAgo(30)]),
          pool.query<{ total: string }>('SELECT COALESCE(SUM(amount),0) AS total FROM expenses WHERE created_at >= $1', [dayAgo(30)]),
          pool.query<{ total: string; count: string }>("SELECT COALESCE(SUM(total_amount),0) AS total, COUNT(*) AS count FROM kitchen_orders WHERE status != 'cancelled' AND created_at >= $1", [dayAgo(30)]),
          pool.query<{ count: string }>("SELECT COUNT(*) AS count FROM bookings WHERE date = $1 AND status != 'cancelled'", [getCafeClock().date]),
          pool.query<{ total: string }>("SELECT COALESCE(SUM(duration_hours),0) AS total FROM bookings WHERE status = 'completed' AND created_at >= $1", [dayAgo(30)]),
          pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE created_at >= $1', [dayAgo(7)]),
          pool.query<{ payment_method: string; total: string; count: string }>('SELECT payment_method, COALESCE(SUM(total_amount),0) AS total, COUNT(*) AS count FROM receipts GROUP BY payment_method'),
          pool.query('SELECT items FROM kitchen_orders WHERE status != \'cancelled\' AND created_at >= $1 ORDER BY created_at DESC LIMIT 300', [dayAgo(30)]),
          pool.query<{ station_name: string; hours: string; count: string }>("SELECT COALESCE(station_name,'Station') AS station_name, COALESCE(SUM(duration_hours),0) AS hours, COUNT(*) AS count FROM bookings WHERE status != 'cancelled' AND created_at >= $1 GROUP BY station_name ORDER BY hours DESC LIMIT 10", [dayAgo(30)]),
        ]);
        const foodCounts = new Map<string, { qty: number; revenue: number }>();
        for (const row of topFood.rows as { items: unknown }[]) {
          const list = Array.isArray(row.items) ? (row.items as { name?: string; price?: number; quantity?: number }[]) : [];
          for (const item of list) {
            const name = item.name || 'Item';
            const entry = foodCounts.get(name) ?? { qty: 0, revenue: 0 };
            entry.qty += Number(item.quantity || 0);
            entry.revenue += Number(item.price || 0) * Number(item.quantity || 0);
            foodCounts.set(name, entry);
          }
        }
        return NextResponse.json({
          overview: {
            revenueToday: Number(revToday.rows[0]?.total || 0),
            revenue7d: Number(rev7.rows[0]?.total || 0),
            revenue30d: Number(rev30.rows[0]?.total || 0),
            expenses30d: Number(expenses30.rows[0]?.total || 0),
            profit30d: Number(rev30.rows[0]?.total || 0) - Number(expenses30.rows[0]?.total || 0),
            foodSales30d: Number(foodSales.rows[0]?.total || 0),
            foodOrders30d: Number(foodSales.rows[0]?.count || 0),
            bookingsToday: Number(bookingsToday.rows[0]?.count || 0),
            gamingHours30d: Number(gamingHours.rows[0]?.total || 0),
            newCustomers7d: Number(newUsers.rows[0]?.count || 0),
            paymentBreakdown: payBreakdown.rows,
            topFood: [...foodCounts.entries()].map(([name, v]) => ({ name, qty: v.qty, revenue: v.revenue })).sort((a, b) => b.qty - a.qty).slice(0, 8),
            stationUsage: stationUse.rows,
          },
        });
      }
      case 'shifts': {
        if (!hasPermission(user, 'operations:view') && !isStaffSelf(user)) {
          return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
        }
        const { rows } = await pool.query(
          'SELECT * FROM staff_shifts ORDER BY clock_in DESC LIMIT 100',
        );
        return NextResponse.json({ shifts: rows });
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
        const needed = resource === 'pricing_rules' || resource === 'coupons'
          ? 'pricing:view'
          : resource === 'staff_logs'
            ? 'staff:view'
            : 'operations:view';
        if (!hasPermission(user, needed)) {
          return forbidden('Admin access required.');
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
        // Prices and stock come from the menu in the database, never the client.
        const rawItems = Array.isArray(payload.items) ? payload.items : [];
        const wants = rawItems.map((entry) => {
          const item = entry && typeof entry === 'object' ? (entry as Payload) : {};
          return {
            id: text(item, 'id', 80),
            name: text(item, 'name', 80),
            quantity: Math.min(50, Math.max(1, wholeNumber(item.quantity) ?? 1)),
          };
        }).filter((item) => item.id || item.name);
        if (!wants.length) return badRequest('Add at least one menu item.');

        const { rows: menuRows } = await pool.query<{ data: { id: string; name: string; price: number; isSoldOut?: boolean; stockQty?: number } }>(
          'SELECT data FROM food_items',
        );
        const menu = menuRows.map((row) => row.data);
        const items: { id: string; name: string; quantity: number; price: number }[] = [];
        for (const want of wants) {
          const found = menu.find((entry) => entry.id === want.id || entry.name.toLowerCase() === want.name.toLowerCase());
          if (!found) return badRequest(`"${want.name || want.id}" is not on the menu.`);
          if (found.isSoldOut || found.stockQty === 0) return badRequest(`"${found.name}" is sold out.`);
          if (typeof found.stockQty === 'number' && found.stockQty < want.quantity) {
            return badRequest(`Only ${found.stockQty} left of "${found.name}".`);
          }
          items.push({ id: found.id, name: found.name, quantity: want.quantity, price: Number(found.price) || 0 });
        }
        const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const paymentMethod = ['cash', 'wallet', 'upi', 'card'].includes(text(payload, 'paymentMethod', 20))
          ? text(payload, 'paymentMethod', 20)
          : 'cash';

        if (paymentMethod === 'wallet' && totalAmount > 0) {
          const debit = await adjustWallet({
            userId: user.id,
            amount: -totalAmount,
            type: 'food_payment',
            reason: 'Cafe food order',
            staffId: hasPermission(user, 'operations:create') ? user.id : undefined,
            staffName: hasPermission(user, 'operations:create') ? user.name : undefined,
          });
          if (!debit.ok) return NextResponse.json({ error: debit.error }, { status: 402 });
        }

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
            paymentMethod,
            now,
          ],
        );

        // Decrement tracked stock (items without stockQty are untracked).
        for (const item of items) {
          const current = menu.find((entry) => entry.id === item.id);
          if (current && typeof current.stockQty === 'number') {
            const nextQty = Math.max(0, current.stockQty - item.quantity);
            await pool.query('UPDATE food_items SET data = $2 WHERE id = $1', [
              item.id,
              JSON.stringify({ ...current, stockQty: nextQty, isSoldOut: nextQty === 0 ? true : current.isSoldOut }),
            ]).catch(() => {});
          }
        }
        if (hasPermission(user, 'operations:create') && paymentMethod !== 'wallet') {
          // Staff walk-in order paid in cash/UPI/card at the desk: record a
          // receipt line through the order itself (visible in kitchen queue).
        }
        return NextResponse.json({ ok: true, id, totalAmount }, { status: 201 });
      }
      case 'updateKitchenStatus': {
        if (!hasPermission(user, 'operations:edit')) return forbidden('Kitchen access required.');
        const status = text(payload, 'status', 20);
        if (!KITCHEN_STATUSES.includes(status as (typeof KITCHEN_STATUSES)[number])) {
          return badRequest('Choose a valid kitchen status.');
        }
        const { rows: updatedRows } = await pool.query<{ user_id: string | null }>(
          'UPDATE kitchen_orders SET status = $1 WHERE id = $2 RETURNING user_id',
          [status, text(payload, 'id', 60)],
        );
        if (!updatedRows[0]) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
        if (updatedRows[0].user_id) {
          await createNotification(updatedRows[0].user_id, 'Food order update', `Your cafe order is now ${status}.`).catch(() => {});
        }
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
        const existing = await pool.query(
          'SELECT id FROM tournament_registrations WHERE tournament_id = $1 AND user_id = $2',
          [tournamentId, user.id],
        );
        if (existing.rows[0]) {
          return NextResponse.json({ error: 'You are already registered for this tournament.' }, { status: 409 });
        }
        if (entryFee > 0) {
          const debit = await adjustWallet({
            userId: user.id,
            amount: -entryFee,
            type: 'tournament_entry',
            reason: `Tournament entry: ${tournamentId}`,
          });
          if (!debit.ok) {
            return NextResponse.json({ error: `${debit.error} Top up your wallet at the front desk, or pay the entry fee at the cafe.` }, { status: 402 });
          }
        }
        const id = newId('treg');
        const { rowCount } = await pool.query(
          `INSERT INTO tournament_registrations (id, tournament_id, user_id, gamer_tag, game_title, entry_fee, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (tournament_id, user_id) DO NOTHING`,
          [id, tournamentId, user.id, gamerTag, tournament.game || null, entryFee, now],
        );
        if (!rowCount) {
          return NextResponse.json({ error: 'You are already registered for this tournament.' }, { status: 409 });
        }
        await createNotification(user.id, 'Tournament registered', `You registered for ${tournament.game || 'the tournament'}. Entry fee: ₹${entryFee}.`).catch(() => {});
        return NextResponse.json({ ok: true, id, entryFee }, { status: 201 });
      }
      case 'addExpense': {
        if (!hasPermission(user, 'operations:create')) return forbidden('Admin access required.');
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
        if (!hasPermission(user, 'operations:create')) return forbidden('Admin access required.');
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
        if (!hasPermission(user, 'operations:create')) return forbidden('Admin access required.');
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
        if (!hasPermission(user, 'operations:create')) return forbidden('Admin access required.');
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
      case 'replyReview': {
        if (!hasPermission(user, 'operations:edit')) return forbidden('Admin access required.');
        const reply = text(payload, 'reply', 600);
        if (reply.length < 2) return badRequest('Write a reply first.');
        const { rows } = await pool.query<{ user_id: string }>(
          'UPDATE reviews SET owner_reply = $1 WHERE id = $2 RETURNING user_id',
          [reply, text(payload, 'id', 60)],
        );
        if (!rows[0]) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
        await createNotification(rows[0].user_id, 'Reply to your review', reply).catch(() => {});
        return NextResponse.json({ ok: true });
      }
      case 'hideReview': {
        if (!hasPermission(user, 'operations:edit')) return forbidden('Admin access required.');
        const hidden = payload.hidden === true;
        const { rowCount } = await pool.query('UPDATE reviews SET is_hidden = $1 WHERE id = $2', [hidden, text(payload, 'id', 60)]);
        if (!rowCount) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
        return NextResponse.json({ ok: true });
      }
      case 'redeemLoyalty': {
        const points = wholeNumber(payload.points);
        if (points === null) return badRequest('Choose how many points to redeem.');
        const result = await redeemLoyaltyPoints(user.id, points);
        if (!result.ok) return badRequest(result.error);
        return NextResponse.json(result);
      }
      case 'awardPoints': {
        if (!isOwner(user)) return forbidden('Owner access required.');
        const targetId = text(payload, 'userId', 60);
        const points = wholeNumber(payload.points);
        if (!targetId || points === null || points === 0 || Math.abs(points) > 100000) return badRequest('Enter a user and points amount.');
        const total = await awardLoyaltyPoints(targetId, points, 'Goodwill points from the cafe');
        return NextResponse.json({ ok: true, points: total });
      }
      case 'clockIn': {
        if (!isStaffSelf(user)) return forbidden('Staff access required.');
        const clock = getCafeClock();
        const open = await pool.query('SELECT id FROM staff_shifts WHERE staff_id = $1 AND clock_out IS NULL ORDER BY clock_in DESC LIMIT 1', [user.id]);
        if (open.rows[0]) return badRequest('You are already clocked in.');
        const id = newId('shift');
        await pool.query('INSERT INTO staff_shifts (id, staff_id, staff_name, date, clock_in) VALUES ($1, $2, $3, $4, $5)', [id, user.id, user.name, clock.date, now]);
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'clockOut': {
        if (!isStaffSelf(user)) return forbidden('Staff access required.');
        const { rows } = await pool.query(
          'UPDATE staff_shifts SET clock_out = $2 WHERE id = (SELECT id FROM staff_shifts WHERE staff_id = $1 AND clock_out IS NULL ORDER BY clock_in DESC LIMIT 1) RETURNING id',
          [user.id, now],
        );
        if (!rows[0]) return badRequest('You are not clocked in.');
        return NextResponse.json({ ok: true });
      }
      case 'create_pricing_rule': {
        if (!hasPermission(user, 'pricing:edit')) return forbidden('Pricing access required.');
        const name = text(payload, 'name', 120);
        const ruleType = text(payload, 'ruleType', 40);
        const multiplier = Number(payload.multiplier ?? 1);
        const flatPriceRaw = payload.flatPrice;
        const flatPrice = flatPriceRaw != null && flatPriceRaw !== '' ? wholeNumber(flatPriceRaw) : null;
        if (!name || !ruleType) return badRequest('Rule name and type are required.');
        if (!Number.isFinite(multiplier) || multiplier < 0.1 || multiplier > 10) return badRequest('Multiplier must be between 0.1 and 10.');
        if (flatPriceRaw != null && flatPriceRaw !== '' && (flatPrice === null || flatPrice < 0)) return badRequest('Flat price must be ₹0 or more.');
        const id = newId('pr');
        await pool.query(
          'INSERT INTO pricing_rules (id, name, rule_type, multiplier, flat_price, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
          [id, name, ruleType, multiplier, flatPrice, now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'create_coupon': {
        if (!hasPermission(user, 'pricing:edit')) return forbidden('Pricing access required.');
        const code = text(payload, 'code', 40).toUpperCase();
        const discountPercent = wholeNumber(payload.discountPercent);
        const minSpend = wholeNumber(payload.minSpend) ?? 0;
        if (!code || !/^[A-Z0-9_-]{3,40}$/.test(code)) return badRequest('Promo code must be 3 to 40 letters, numbers, _ or -.');
        if (discountPercent === null || discountPercent < 1 || discountPercent > 100) return badRequest('Discount must be between 1% and 100%.');
        if (minSpend < 0) return badRequest('Minimum spend cannot be negative.');
        const id = newId('cpn');
        try {
          await pool.query(
            'INSERT INTO coupons (id, code, discount_percent, min_spend, is_active, created_at) VALUES ($1, $2, $3, $4, TRUE, $5)',
            [id, code, discountPercent, minSpend, now],
          );
        } catch (error) {
          if (error instanceof Error && 'code' in error && error.code === '23505') {
            return NextResponse.json({ error: 'That promo code already exists.' }, { status: 409 });
          }
          throw error;
        }
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    }
  } catch (error) {
    console.error('POST /api/platform failed.', error);
    return NextResponse.json({ error: 'Platform operation failed.' }, { status: 500 });
  }
}
