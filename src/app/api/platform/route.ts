import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { ensurePlatformSchema } from '@/lib/platform-db';

export async function GET(req: NextRequest) {
  try {
    const pool = await ensurePlatformSchema();
    const { searchParams } = new URL(req.url);
    const resource = searchParams.get('resource') || 'overview';
    const user = await getSessionUser();

    switch (resource) {
      case 'leaderboard': {
        const game = searchParams.get('game');
        const { rows } = game
          ? await pool.query(
              `SELECT gamer_tag, SUM(wins) AS wins, SUM(score) AS points FROM tournament_registrations WHERE game_title = $1 GROUP BY gamer_tag ORDER BY points DESC LIMIT 50`,
              [game],
            )
          : await pool.query(
              `SELECT gamer_tag, SUM(wins) AS wins, SUM(score) AS points FROM tournament_registrations GROUP BY gamer_tag ORDER BY points DESC LIMIT 50`,
            );
        return NextResponse.json({ leaderboard: rows });
      }
      case 'reviews': {
        const { rows } = await pool.query(
          'SELECT * FROM reviews WHERE is_hidden = false ORDER BY created_at DESC LIMIT 50',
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
      case 'kitchen':
      case 'expenses':
      case 'equipment':
      case 'queue':
      case 'lost_and_found':
      case 'staff_logs': {
        if (!user || user.role !== 'admin') {
          return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
        }
        const tableMap: Record<string, string> = {
          kitchen: 'kitchen_orders',
          expenses: 'expenses',
          equipment: 'equipment',
          queue: 'waiting_queue',
          lost_and_found: 'lost_and_found',
          staff_logs: 'staff_logs',
        };
        const { rows } = await pool.query(`SELECT * FROM ${tableMap[resource]} ORDER BY 1 DESC LIMIT 100`);
        return NextResponse.json({ items: rows });
      }
      default:
        return NextResponse.json({ ok: true });
    }
  } catch (e) {
    console.error('GET /api/platform error:', e);
    return NextResponse.json({ error: 'Failed to load platform data.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const pool = await ensurePlatformSchema();
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { action, payload } = body as { action: string; payload: any };
    const now = new Date().toISOString();
    const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    switch (action) {
      case 'createKitchenOrder': {
        const id = uid('kord');
        await pool.query(
          `INSERT INTO kitchen_orders (id, booking_id, user_id, customer_name, items, total_amount, status, payment_method, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7, $8)`,
          [id, payload.bookingId || null, user.id, payload.customerName || user.name, JSON.stringify(payload.items || []), Number(payload.totalAmount) || 0, payload.paymentMethod || 'cash', now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'updateKitchenStatus': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required' }, { status: 403 });
        await pool.query('UPDATE kitchen_orders SET status = $1 WHERE id = $2', [payload.status, payload.id]);
        return NextResponse.json({ ok: true });
      }
      case 'createReview': {
        const id = uid('rev');
        await pool.query(
          `INSERT INTO reviews (id, user_id, gamer_tag, category, rating, comment, photo_url, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [id, user.id, payload.gamerTag || user.name, payload.category || 'gaming', Math.min(5, Math.max(1, Number(payload.rating) || 5)), payload.comment || '', payload.photoUrl || null, now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'registerTournament': {
        const id = uid('treg');
        await pool.query(
          `INSERT INTO tournament_registrations (id, tournament_id, user_id, gamer_tag, game_title, entry_fee, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (tournament_id, user_id) DO NOTHING`,
          [id, payload.tournamentId, user.id, payload.gamerTag || user.name, payload.gameTitle || null, Number(payload.entryFee) || 0, now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addExpense': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required' }, { status: 403 });
        const id = uid('exp');
        await pool.query(
          `INSERT INTO expenses (id, category, amount, description, expense_date, created_by, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [id, payload.category, Number(payload.amount) || 0, payload.description || '', payload.expenseDate || now.slice(0, 10), user.id, now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addEquipment': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required' }, { status: 403 });
        const id = uid('eqp');
        await pool.query(
          `INSERT INTO equipment (id, name, type, condition, warranty_until, repair_cost, notes, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [id, payload.name, payload.type, payload.condition || 'good', payload.warrantyUntil || null, Number(payload.repairCost) || 0, payload.notes || '', now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addQueue': {
        const id = uid('que');
        await pool.query(
          `INSERT INTO waiting_queue (id, customer_name, phone, station_type, party_size, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, payload.customerName, payload.phone, payload.stationType, Number(payload.partySize) || 1, now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      case 'addLostFound': {
        if (user.role !== 'admin') return NextResponse.json({ error: 'Admin required' }, { status: 403 });
        const id = uid('laf');
        await pool.query(
          `INSERT INTO lost_and_found (id, item_name, description, found_at)
           VALUES ($1, $2, $3, $4)`,
          [id, payload.itemName, payload.description || '', now],
        );
        return NextResponse.json({ ok: true, id }, { status: 201 });
      }
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    }
  } catch (e) {
    console.error('POST /api/platform error:', e);
    return NextResponse.json({ error: 'Platform operation failed.' }, { status: 500 });
  }
}
