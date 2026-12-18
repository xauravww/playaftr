'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Textarea } from '@/components/ui/Textarea';
import type { FoodItem, Game, GamePlatform, GamingStation } from '@/types';
import { ActionButton, AdminInput, Feedback, panelClass, validatePrice, validateRequired } from './admin-ui';
import { tStatic } from '@/lib/i18n';
import { useT } from '@/context/LangContext';

const options = (entries: Record<string, string>) => Object.entries(entries).map(([value, label]) => ({ value, label }));
export const stationCategories = options({ 'god-pc': 'RTX 4090 PC', 'pro-pc': 'RTX 4070 PC', ps5: 'PS5 pod', 'sim-racing': 'Racing simulator', vr: 'VR booth', 'vip-lounge': 'Squad room' });
export const stationStatuses = options({ available: 'Available', occupied: 'Occupied', reserved: 'Reserved', maintenance: 'Maintenance' });
export const gameCategories = options({ fps: 'Shooter', racing: 'Racing', fighting: 'Fighting', 'battle-royale': 'Battle royale', 'rpg-aaa': 'Story & action', sports: 'Sports', party: 'Party' });
export const foodCategories = options({ drinks: 'Drinks & coffee', bites: 'Sides', burgers: 'Burgers', combos: 'Combos' });

type EditorProps<T> = { item?: T; saving: boolean; close: () => void; save: (item: T) => void; error?: string };

function Editor({ saving, close, error, submit, children }: {
  saving: boolean; close: () => void; error?: string; submit: (event: FormEvent) => void; children: ReactNode;
}) {
  const t = useT();
  return (
    <form onSubmit={submit} noValidate className={`${panelClass} space-y-4 p-4 shadow-brutal-xs sm:p-5`} aria-busy={saving}>
      {error && <Feedback error>{error}</Feedback>}
      <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">{children}</fieldset>
      <div className="flex flex-wrap justify-end gap-2.5 border-t border-(--ink-black)/15 pt-4">
        <ActionButton variant="secondary" onClick={close} disabled={saving}>{t('Cancel')}</ActionButton>
        <ActionButton type="submit" disabled={saving}>{saving ? t('Saving…') : t('Save changes')}</ActionButton>
      </div>
    </form>
  );
}

const isImageLink = (value: string) => !value.trim() || /^\/(?!\/)/.test(value.trim()) || /^https?:\/\/[^\s]+$/i.test(value.trim());
const imageError = (value: string) => isImageLink(value) ? null : tStatic('Enter an image link beginning with https:// or a site path.');
const newItemId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export function StationEditor({ item, ...editor }: EditorProps<GamingStation>) {
  const t = useT();
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<GamingStation['category']>(item?.category ?? 'god-pc');
  const [status, setStatus] = useState<GamingStation['status']>(item?.status ?? 'available');
  const [price, setPrice] = useState(item ? String(item.hourlyRate) : '');
  const [image, setImage] = useState(item?.image ?? '');
  const [specs, setSpecs] = useState(item?.specs ?? { gpu: '', cpu: '', ram: '', display: '', peripherals: '', seat: '' });
  const [attempted, setAttempted] = useState(false);
  const nameError = validateRequired('a station name');

  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (editor.saving || nameError(name) || validatePrice(price) || imageError(image)) return;
    editor.save({
      ...item, id: item?.id ?? newItemId('station'), name: name.trim(), category, status, hourlyRate: Number(price), specs,
      image: image.trim(), features: item?.features ?? [],
      currentGamer: status === 'occupied' ? item?.currentGamer : undefined,
      activeUntil: status === 'occupied' ? item?.activeUntil : undefined,
    });
  }

  return <Editor {...editor} submit={submit}>
    <AdminInput label={t('Station name')} required value={name} onChange={(event) => setName(event.target.value)} validate={nameError} error={attempted ? nameError(name) ?? undefined : undefined} />
    <CustomSelect label={t('Category')} value={category} onChange={(value) => setCategory(value as GamingStation['category'])} options={stationCategories.map((option) => ({ ...option, label: t(option.label) }))} />
    <AdminInput label={t('Hourly rate (₹)')} required inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} validate={validatePrice} error={attempted ? validatePrice(price) ?? undefined : undefined} />
    <CustomSelect label={t('Availability')} value={status} onChange={(value) => setStatus(value as GamingStation['status'])} options={stationStatuses.map((option) => ({ ...option, label: t(option.label) }))} />
    <details className="min-w-0 rounded-lg border border-(--ink-black)/20 px-3 sm:col-span-2" open={attempted && !isImageLink(image) ? true : undefined}>
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">{t('Hardware and photo (optional)')}</summary>
      <div className="grid gap-4 pb-4 sm:grid-cols-2">
        {(['gpu', 'cpu', 'ram', 'display', 'peripherals', 'seat'] as const).map((key) => <AdminInput key={key} label={t({ gpu: 'Graphics card', cpu: 'Processor', ram: 'Memory', display: 'Display', peripherals: 'Peripherals', seat: 'Seat' }[key])} value={specs[key]} onChange={(event) => setSpecs((prev) => ({ ...prev, [key]: event.target.value }))} />)}
        <div className="sm:col-span-2"><AdminInput label={t('Photo URL')} value={image} onChange={(event) => setImage(event.target.value)} validate={imageError} error={attempted ? imageError(image) ?? undefined : undefined} /></div>
      </div>
    </details>
  </Editor>;
}

const platforms: GamePlatform[] = ['PS4', 'PS5'];

export function GameEditor({ item, ...editor }: EditorProps<Game>) {
  const t = useT();
  const [name, setName] = useState(item?.title ?? '');
  const [category, setCategory] = useState<Game['category']>(item?.category ?? 'fps');
  const [supported, setSupported] = useState<GamePlatform[]>(item?.platforms ?? ['PS5']);
  const [cover, setCover] = useState(item?.cover ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [attempted, setAttempted] = useState(false);
  const nameError = validateRequired('a game title');

  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (editor.saving || nameError(name) || !supported.length || imageError(cover)) return;
    editor.save({ ...item, id: item?.id ?? newItemId('game'), title: name.trim(), category, platforms: supported, cover: cover.trim(), description: description.trim(), isTrending: item?.isTrending ?? false, isNewDrop: item?.isNewDrop ?? true });
  }

  return <Editor {...editor} submit={submit}>
    <AdminInput label={t('Game title')} required value={name} onChange={(event) => setName(event.target.value)} validate={nameError} error={attempted ? nameError(name) ?? undefined : undefined} />
    <CustomSelect label={t('Genre')} value={category} onChange={(value) => setCategory(value as Game['category'])} options={gameCategories.map((option) => ({ ...option, label: t(option.label) }))} />
    <div role="group" aria-labelledby="platform-label" aria-describedby={attempted && !supported.length ? 'platform-error' : undefined}>
      <p id="platform-label" className="mb-1.5 text-sm font-semibold">{t('Platforms')}</p>
      <div className="flex gap-2">
        {platforms.map((platform) => {
          const selected = supported.includes(platform);
          return <ActionButton key={platform} variant={selected ? 'acid' : 'secondary'} aria-pressed={selected} onClick={() => setSupported((prev) => selected ? prev.filter((item) => item !== platform) : [...prev, platform])}>{platform}</ActionButton>;
        })}
      </div>
      {attempted && !supported.length && <p id="platform-error" className="mt-1 text-xs font-bold text-(--status-danger-ink)">{t('Choose at least one platform.')}</p>}
    </div>
    <AdminInput label={t('Cover art URL (optional)')} value={cover} onChange={(event) => setCover(event.target.value)} validate={imageError} error={attempted ? imageError(cover) ?? undefined : undefined} />
    <div className="sm:col-span-2"><Textarea label={t('Description (optional)')} value={description} onChange={setDescription} rows={2} /></div>
  </Editor>;
}

export function FoodEditor({ item, ...editor }: EditorProps<FoodItem>) {
  const t = useT();
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState<FoodItem['category']>(item?.category ?? 'drinks');
  const [price, setPrice] = useState(item ? String(item.price) : '');
  const [tag, setTag] = useState(item?.tag ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [stockQty, setStockQty] = useState(item?.stockQty !== undefined ? String(item.stockQty) : '');
  const [attempted, setAttempted] = useState(false);
  const nameError = validateRequired('an item name');
  const stockError = (value: string): string | null => {
    if (!value.trim()) return null;
    return /^\d+$/.test(value.trim()) ? null : tStatic('Enter a whole number, or leave blank for untracked stock.');
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (editor.saving || nameError(name) || validatePrice(price) || stockError(stockQty)) return;
    const qty = stockQty.trim() ? Number(stockQty) : undefined;
    editor.save({ ...item, id: item?.id ?? newItemId('food'), name: name.trim(), category, price: Number(price), tag: tag.trim(), description: description.trim(), isPopular: item?.isPopular ?? false, isSoldOut: qty === 0 ? true : item?.isSoldOut ?? false, stockQty: qty });
  }

  return <Editor {...editor} submit={submit}>
    <AdminInput label={t('Item name')} required value={name} onChange={(event) => setName(event.target.value)} validate={nameError} error={attempted ? nameError(name) ?? undefined : undefined} />
    <CustomSelect label={t('Category')} value={category} onChange={(value) => setCategory(value as FoodItem['category'])} options={foodCategories.map((option) => ({ ...option, label: t(option.label) }))} />
    <AdminInput label={t('Price (₹)')} required inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} validate={validatePrice} error={attempted ? validatePrice(price) ?? undefined : undefined} />
    <AdminInput label={t('Menu label (optional)')} value={tag} onChange={(event) => setTag(event.target.value)} placeholder={t('e.g. Cold drink')} />
    <AdminInput label={t('Stock quantity (blank = untracked)')} inputMode="numeric" value={stockQty} onChange={(event) => setStockQty(event.target.value)} validate={stockError} error={attempted ? stockError(stockQty) ?? undefined : undefined} placeholder={t('e.g. 24')} />
    <div className="sm:col-span-2"><Textarea label={t('Description (optional)')} value={description} onChange={setDescription} rows={2} /></div>
  </Editor>;
}
