'use client';

import { useState, type ReactNode } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import GameCoverArt from '@/components/GameCoverArt';
import { CustomSelect, type SelectOption } from '@/components/ui/CustomSelect';
import type { FoodItem, Game, GamingStation } from '@/types';
import { FoodEditor, GameEditor, StationEditor, foodCategories, gameCategories, stationCategories, stationStatuses } from './CatalogEditors';
import { ActionButton, EditorHeader, EmptyState, Feedback, ListFooter, PAGE_SIZE, SearchField, SectionHeader, StatusBadge, formatRupees, panelClass, type ConfirmAction } from './admin-ui';
import { errorMessage } from './admin-request';
import type { AdminCafe } from './useAdminCafe';
import { useT } from '@/context/LangContext';

type Item = GamingStation | Game | FoodItem;
type QuickAction<T> = { label: string; next: T };
type EditorProps<T> = { item?: T; saving: boolean; close: () => void; save: (item: T) => void; error?: string };

interface InventoryProps<T extends Item> {
  cafe: AdminCafe;
  confirm: ConfirmAction;
  items: T[];
  title: string;
  description: string;
  singular: string;
  name: (item: T) => string;
  detail: (item: T) => string;
  status: (item: T) => ReactNode;
  save: (item: T) => Promise<void>;
  remove: (id: string) => Promise<void>;
  edit: (props: EditorProps<T>) => ReactNode;
  filters?: { label: string; options: SelectOption[]; matches: (item: T, value: string) => boolean };
  quickAction?: (item: T) => QuickAction<T>;
  thumbnail?: (item: T) => ReactNode;
}

function Inventory<T extends Item>({
  cafe, confirm, items, title, description, singular, name, detail, status, save, remove, edit, filters, quickAction, thumbnail,
}: InventoryProps<T>) {
  const t = useT();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [editor, setEditor] = useState<T | 'new' | null>(null);
  const [savingId, setSavingId] = useState('');
  const [editorError, setEditorError] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const term = search.trim().toLowerCase();
  const results = items.filter((item) => `${name(item)} ${detail(item)}`.toLowerCase().includes(term) && (!filters || filter === 'all' || filters.matches(item, filter)));
  const canEdit = Boolean(cafe.data) && !cafe.loading;

  function openEditor(item: T | 'new') {
    setEditor(item);
    setNotice(null);
    setEditorError('');
  }

  function closeEditor() {
    const focusId = editor && editor !== 'new' ? `edit-${editor.id}` : 'add-catalog-item';
    setEditor(null);
    requestAnimationFrame(() => (document.getElementById(focusId) ?? document.getElementById('add-catalog-item'))?.focus());
  }

  async function run(id: string, work: () => Promise<void>, message: string, editing = false) {
    if (savingId) return;
    setSavingId(id);
    setNotice(null);
    setEditorError('');
    try {
      await work();
      if (editing) {
        if (editor === 'new') {
          setSearch('');
          setFilter('all');
          setLimit(PAGE_SIZE);
        }
        closeEditor();
      }
      setNotice({ text: message });
    } catch (error) {
      const text = errorMessage(error, t('Couldn’t save the change. Try again.'));
      if (editing) setEditorError(text);
      else setNotice({ text, error: true });
    } finally {
      setSavingId('');
    }
  }

  const action = t(`Add ${singular}`);
  if (editor) {
    return (
      <div className="max-w-3xl space-y-5 sm:space-y-6">
        <EditorHeader title={editor === 'new' ? action : t(`Edit ${singular}`)} backLabel={t(`Back to ${title.toLowerCase()}`)} onBack={closeEditor} busy={Boolean(savingId)} />
        {edit({
          item: editor === 'new' ? undefined : editor,
          saving: Boolean(savingId),
          close: closeEditor,
          error: editorError,
          save: (item) => void run(item.id, () => save(item), t(`${name(item)} saved.`, `${name(item)} सेव हो गया।`), true),
        })}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader title={t(title)} description={t(description)} action={canEdit ? action : undefined} actionId="add-catalog-item" onAction={() => { if (!savingId) openEditor('new'); }} />

      <section className={panelClass} aria-label={t(`${title} list`)} aria-busy={cafe.loading}>
        {cafe.loading && !cafe.data ? (
          <div className="px-5 py-8" role="status">{t(`Loading ${title.toLowerCase()}…`)}</div>
        ) : cafe.error && !cafe.data ? (
          <EmptyState title={t(`${title} couldn’t load`)} action={<ActionButton variant="secondary" onClick={cafe.reload}>{t('Try again')}</ActionButton>}>{cafe.error}</EmptyState>
        ) : (
          <>
            <div className={`grid gap-3 px-4 py-4 sm:px-5 ${filters ? 'sm:grid-cols-[minmax(0,1fr)_11rem]' : ''}`}>
              <SearchField label={t(`Search ${title.toLowerCase()}`)} placeholder={t(`Search ${title.toLowerCase()}`)} value={search} onChange={(value) => { setSearch(value); setLimit(PAGE_SIZE); }} />
              {filters && <CustomSelect ariaLabel={t(filters.label)} value={filter} onChange={(value) => { setFilter(value); setLimit(PAGE_SIZE); }} options={filters.options.map((option) => ({ ...option, label: t(option.label) }))} />}
              {notice && <div className="sm:col-span-full"><Feedback error={notice.error}>{notice.text}</Feedback></div>}
            </div>
            {results.length ? (
              <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
                {results.slice(0, limit).map((item) => {
                  const label = name(item);
                  const quick = quickAction?.(item);
                  return (
                    <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        {thumbnail && <div className="h-12 w-15 shrink-0 overflow-hidden rounded-md border border-(--ink-black)" aria-hidden="true">{thumbnail(item)}</div>}
                        <div className="min-w-0">
                          <h2 className="wrap-anywhere leading-tight font-bold">{t(label)}</h2>
                          <p className="mt-0.5 wrap-anywhere text-sm text-(--ink-black)/75">{detail(item)}</p>
                        </div>
                      </div>
                      <div className="flex min-w-0 flex-wrap items-center gap-1 sm:justify-end sm:gap-1.5">
                        <div className="mr-1">{status(item)}</div>
                        {quick && <ActionButton variant="ghost" size="sm" disabled={Boolean(savingId)} aria-label={`${t(quick.label)}: ${t(label)}`} className="px-2!" onClick={() => void run(item.id, () => save(quick.next), t(`${label} updated.`, `${label} अपडेट हो गया।`))}>{t(quick.label)}</ActionButton>}
                        <ActionButton id={`edit-${item.id}`} variant="ghost" size="sm" disabled={Boolean(savingId)} aria-label={t(`Edit ${label}`, `${label} संपादित करें`)} className="gap-1.5! px-2!" onClick={() => openEditor(item)}><Pencil size={14} aria-hidden="true" /> {t('Edit')}</ActionButton>
                        <ActionButton variant="ghost" size="sm" aria-label={t(`Delete ${label}`, `${label} हटाएँ`)} disabled={Boolean(savingId)} className="w-11 p-0! text-(--status-danger-ink)! hover:bg-(--status-danger-bg)!" onClick={() => confirm({
                          title: t(`Delete ${singular}?`), message: t(`${label} will be removed from the public site.`, `${label} पब्लिक साइट से हटा दिया जाएगा।`), label: t(`Delete ${singular}`),
                          run: () => void run(item.id, () => remove(item.id), t(`${label} deleted.`, `${label} हटा दिया गया।`)),
                        })}><Trash2 size={16} aria-hidden="true" /></ActionButton>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="border-t border-(--ink-black)/15">
                <EmptyState title={items.length ? t('No matching results') : t(`Nothing in ${title.toLowerCase()} yet`)} action={items.length ?
                  <ActionButton variant="secondary" onClick={() => { setSearch(''); setFilter('all'); setLimit(PAGE_SIZE); }}>{t('Clear filters')}</ActionButton> :
                  <ActionButton variant="secondary" onClick={() => openEditor('new')}>{action}</ActionButton>
                }>{items.length ? t('Try a different search or filter.') : t(`Add a ${singular} to get started.`)}</EmptyState>
              </div>
            )}
            <ListFooter shown={limit} total={results.length} onMore={() => setLimit((value) => value + PAGE_SIZE)} />
          </>
        )}
      </section>
    </div>
  );
}

type PanelProps = { cafe: AdminCafe; confirm: ConfirmAction };
const optionLabel = (options: SelectOption[], value: string) => options.find((item) => item.value === value)?.label ?? value;

export function AdminStations({ cafe, confirm }: PanelProps) {
  const t = useT();
  return <Inventory
    cafe={cafe} confirm={confirm} items={cafe.data?.stations ?? []}
    title="Stations" description="Set availability, update hourly rates, and edit equipment details." singular="station"
    name={(item) => item.name} detail={(item) => t(`${optionLabel(stationCategories, item.category)} · ${formatRupees(item.hourlyRate)}/hr`, `${t(optionLabel(stationCategories, item.category))} · ${formatRupees(item.hourlyRate)}/घंटा`)}
    status={(item) => <StatusBadge tone={item.status === 'available' ? 'ready' : item.status === 'maintenance' ? 'warning' : 'neutral'}>{t(optionLabel(stationStatuses, item.status))}</StatusBadge>}
    save={(item) => cafe.saveItem('stations', item)} remove={(id) => cafe.deleteItem('stations', id)}
    edit={(props) => <StationEditor key={props.item?.id ?? 'new'} {...props} />}
    filters={{ label: 'Station availability', options: [{ value: 'all', label: 'All statuses' }, ...stationStatuses], matches: (item, value) => item.status === value }}
  />;
}

export function AdminGames({ cafe, confirm }: PanelProps) {
  const t = useT();
  return <Inventory
    cafe={cafe} confirm={confirm} items={cafe.data?.games ?? []}
    title="Games" description="Manage the library and choose which games to feature on the site." singular="game"
    name={(item) => item.title} detail={(item) => `${item.platforms.join(' / ')} · ${t(optionLabel(gameCategories, item.category))}`}
    status={(item) => item.isTrending ? <StatusBadge tone="ready">{t('Featured')}</StatusBadge> : null}
    save={(item) => cafe.saveItem('games', item)} remove={(id) => cafe.deleteItem('games', id)}
    edit={(props) => <GameEditor key={props.item?.id ?? 'new'} {...props} />}
    quickAction={(item) => ({ label: item.isTrending ? 'Unfeature' : 'Feature', next: { ...item, isTrending: !item.isTrending } })}
    thumbnail={(item) => <GameCoverArt game={item} />}
    filters={{ label: 'Game platform', options: [{ value: 'all', label: 'All platforms' }, { value: 'PS4', label: 'PS4' }, { value: 'PS5', label: 'PS5' }], matches: (item, value) => item.platforms.some((platform) => platform === value) }}
  />;
}

export function AdminMenu({ cafe, confirm }: PanelProps) {
  const t = useT();
  return <Inventory
    cafe={cafe} confirm={confirm} items={cafe.data?.foodMenu ?? []}
    title="Café menu" description="Edit food and drink prices and keep stock status up to date." singular="menu item"
    name={(item) => item.name} detail={(item) => `${t(optionLabel(foodCategories, item.category))} · ${formatRupees(item.price)}`}
    status={(item) => <StatusBadge tone={item.isSoldOut || item.stockQty === 0 ? 'warning' : typeof item.stockQty === 'number' && item.stockQty <= 5 ? 'warning' : 'ready'}>{item.isSoldOut || item.stockQty === 0 ? t('Sold out') : typeof item.stockQty === 'number' && item.stockQty <= 5 ? t(`Low stock (${item.stockQty})`, `कम स्टॉक (${item.stockQty})`) : t('In stock')}</StatusBadge>}
    save={(item) => cafe.saveItem('foodMenu', item)} remove={(id) => cafe.deleteItem('foodMenu', id)}
    edit={(props) => <FoodEditor key={props.item?.id ?? 'new'} {...props} />}
    quickAction={(item) => ({ label: item.isSoldOut ? 'Restock' : 'Mark sold out', next: { ...item, isSoldOut: !item.isSoldOut } })}
    filters={{ label: 'Menu category', options: [{ value: 'all', label: 'All categories' }, ...foodCategories], matches: (item, value) => item.category === value }}
  />;
}
