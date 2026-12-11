import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  getCafeData,
  seedCafeDataIfEmpty,
  upsertStation,
  deleteStationById,
  upsertGame,
  deleteGameById,
  upsertFoodItem,
  deleteFoodItemById,
  upsertTournament,
  deleteTournamentById,
  setSiteSetting,
} from '@/lib/db';

// GET /api/cafe-data — fetch all cafe data from Postgres
export async function GET() {
  try {
    const data = await getCafeData();
    return NextResponse.json(data);
  } catch (e) {
    console.error('GET /api/cafe-data error:', e);
    return NextResponse.json({ error: 'Failed to load cafe data.' }, { status: 500 });
  }
}

// POST /api/cafe-data — seed or mutate cafe data in Postgres
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body as { action: string; payload: any };

    if (action !== 'seed') {
      const user = await getSessionUser();
      if (!user || user.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
      }
    }

    switch (action) {
      case 'seed':
        await seedCafeDataIfEmpty(payload);
        return NextResponse.json(await getCafeData());
      case 'upsertStation':
        await upsertStation(payload);
        return NextResponse.json({ ok: true });
      case 'deleteStation':
        await deleteStationById(payload.id);
        return NextResponse.json({ ok: true });
      case 'upsertGame':
        await upsertGame(payload);
        return NextResponse.json({ ok: true });
      case 'deleteGame':
        await deleteGameById(payload.id);
        return NextResponse.json({ ok: true });
      case 'upsertFoodItem':
        await upsertFoodItem(payload);
        return NextResponse.json({ ok: true });
      case 'deleteFoodItem':
        await deleteFoodItemById(payload.id);
        return NextResponse.json({ ok: true });
      case 'upsertTournament':
        await upsertTournament(payload);
        return NextResponse.json({ ok: true });
      case 'deleteTournament':
        await deleteTournamentById(payload.id);
        return NextResponse.json({ ok: true });
      case 'setSetting':
        await setSiteSetting(payload.key, payload.value);
        return NextResponse.json({ ok: true });
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
    }
  } catch (e) {
    console.error('POST /api/cafe-data error:', e);
    return NextResponse.json({ error: 'Failed to update cafe data.' }, { status: 500 });
  }
}
