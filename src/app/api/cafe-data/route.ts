import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import type { FoodItem, Game, GamingStation, Tournament } from '@/types';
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
    const body = (await req.json()) as { action?: unknown; payload?: unknown } | null;
    const action = typeof body?.action === 'string' ? body.action : '';
    const raw = body?.payload && typeof body.payload === 'object' ? (body.payload as Record<string, unknown>) : {};
    const text = (key: string) => typeof raw[key] === 'string' ? (raw[key] as string) : '';
    const payload = {
      stations: raw.stations as GamingStation[],
      games: raw.games as Game[],
      foodMenu: raw.foodMenu as FoodItem[],
      tournaments: raw.tournaments as Tournament[],
      announcementText: typeof raw.announcementText === 'string' ? raw.announcementText : undefined,
      id: text('id'),
      key: text('key'),
      value: raw.value,
      item: raw as unknown as GamingStation & Game & FoodItem & Tournament,
    };

    if (action !== 'seed') {
      const user = await getSessionUser();
      const permissionByAction: Record<string, string> = {
        upsertStation: 'stations:edit',
        deleteStation: 'stations:delete',
        upsertGame: 'games:edit',
        deleteGame: 'games:delete',
        upsertFoodItem: 'menu:edit',
        deleteFoodItem: 'menu:delete',
        upsertTournament: 'operations:edit',
        deleteTournament: 'operations:delete',
        setSetting: payload.key === 'announcementText' ? 'banner:edit' : 'operations:edit',
      };
      const needed = permissionByAction[action];
      if (!needed || !hasPermission(user, needed)) {
        return NextResponse.json({ error: 'Admin access required for this change.' }, { status: 403 });
      }
    }

    switch (action) {
      case 'seed':
        await seedCafeDataIfEmpty({ stations: payload.stations, games: payload.games, foodMenu: payload.foodMenu, tournaments: payload.tournaments, announcementText: payload.announcementText });
        return NextResponse.json(await getCafeData());
      case 'upsertStation':
        await upsertStation(payload.item as GamingStation);
        return NextResponse.json({ ok: true });
      case 'deleteStation':
        await deleteStationById(payload.id);
        return NextResponse.json({ ok: true });
      case 'upsertGame':
        await upsertGame(payload.item as Game);
        return NextResponse.json({ ok: true });
      case 'deleteGame':
        await deleteGameById(payload.id);
        return NextResponse.json({ ok: true });
      case 'upsertFoodItem':
        await upsertFoodItem(payload.item as FoodItem);
        return NextResponse.json({ ok: true });
      case 'deleteFoodItem':
        await deleteFoodItemById(payload.id);
        return NextResponse.json({ ok: true });
      case 'upsertTournament':
        await upsertTournament(payload.item as Tournament);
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
