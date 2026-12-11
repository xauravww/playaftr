import { useCallback, useEffect, useState } from 'react';
import type { FoodItem, Game, GamingStation } from '@/types';
import { errorMessage, jsonRequest, requestJson } from './admin-request';

export interface Catalog {
  stations: GamingStation;
  games: Game;
  foodMenu: FoodItem;
}

type CatalogKey = keyof Catalog;
type CafeData = { [K in CatalogKey]: Catalog[K][] } & { settings: Record<string, unknown> };
const saveActions = { stations: 'upsertStation', games: 'upsertGame', foodMenu: 'upsertFoodItem' } as const;
const deleteActions = { stations: 'deleteStation', games: 'deleteGame', foodMenu: 'deleteFoodItem' } as const;

export function useAdminCafe() {
  const [data, setData] = useState<CafeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback((signal?: AbortSignal) => (
    requestJson<CafeData>('/api/cafe-data', 'Couldn’t load the café data. Try again.', { signal })
      .then((data) => {
        if (signal?.aborted) return;
        setData(data);
        setError('');
      })
      .catch((error) => {
        if (!signal?.aborted) setError(errorMessage(error, 'Couldn’t load the café data. Try again.'));
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false);
      })
  ), []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  function reload() {
    setLoading(true);
    void load();
  }

  async function saveItem<K extends CatalogKey>(key: K, item: Catalog[K]) {
    await requestJson('/api/cafe-data', 'Couldn’t save the changes. Try again.', jsonRequest('POST', { action: saveActions[key], payload: item }));
    setData((prev) => {
      if (!prev) return prev;
      const items = prev[key] as Catalog[K][];
      const next = items.some((old) => old.id === item.id) ? items.map((old) => old.id === item.id ? item : old) : [item, ...items];
      return { ...prev, [key]: next };
    });
  }

  async function deleteItem(key: CatalogKey, id: string) {
    await requestJson('/api/cafe-data', 'Couldn’t delete the item. Try again.', jsonRequest('POST', { action: deleteActions[key], payload: { id } }));
    setData((prev) => prev && { ...prev, [key]: prev[key].filter((item) => item.id !== id) });
  }

  async function publishBanner(value: string) {
    await requestJson('/api/cafe-data', 'Couldn’t publish the banner. Try again.', jsonRequest('POST', { action: 'setSetting', payload: { key: 'announcementText', value } }));
    setData((prev) => prev && { ...prev, settings: { ...prev.settings, announcementText: value } });
  }

  return { data, loading, error, reload, saveItem, deleteItem, publishBanner };
}

export type AdminCafe = ReturnType<typeof useAdminCafe>;
