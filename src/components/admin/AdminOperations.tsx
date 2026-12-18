'use client';

import React, { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  ActionButton,
  AdminInput,
  EditorHeader,
  EmptyState,
  Feedback,
  ListFooter,
  PAGE_SIZE,
  SearchField,
  SectionHeader,
  StatusBadge,
  formatRupees,
  panelClass,
  validateRequired,
} from './admin-ui';
import { errorMessage } from './admin-request';
import { useT } from '@/context/LangContext';
import { dateLocale } from '@/lib/format';

type OpsTab = 'kitchen' | 'expenses' | 'equipment' | 'queue' | 'lost_and_found' | 'reviews' | 'wallet' | 'hours';

const OPS_TABS: { id: OpsTab; label: string; singular?: string }[] = [
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'expenses', label: 'Expenses', singular: 'expense' },
  { id: 'equipment', label: 'Equipment', singular: 'equipment' },
  { id: 'queue', label: 'Queue', singular: 'queue entry' },
  { id: 'lost_and_found', label: 'Lost & Found', singular: 'lost item' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'hours', label: 'Hours & Lock' },
];

type KitchenRow = { id: string; customer_name: string; total_amount: number; status: string; payment_method?: string; items?: { name: string; quantity: number; price: number }[] };
type ExpenseRow = { id: string; category: string; amount: number; description?: string; created_at: string };
type EquipmentRow = { id: string; name: string; type: string; condition: string; warranty_until?: string | null; repair_cost?: number };
type QueueRow = { id: string; customer_name: string; phone: string; station_type: string; party_size?: number; status: string };
type LostRow = { id: string; item_name: string; description?: string; status: string };
type ReviewRow = { id: string; gamer_tag?: string; category: string; rating: number; comment?: string; owner_reply?: string | null; is_hidden?: boolean; created_at: string };

const WEEKDAYS = [
  { key: 'mon', label: 'Monday' },
  { key: 'tue', label: 'Tuesday' },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday' },
  { key: 'fri', label: 'Friday' },
  { key: 'sat', label: 'Saturday' },
  { key: 'sun', label: 'Sunday' },
];

export function AdminOperations() {
  const t = useT();
  const [subTab, setSubTab] = useState<OpsTab>('kitchen');
  const [kitchen, setKitchen] = useState<KitchenRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [equipment, setEquipment] = useState<EquipmentRow[]>([]);
  const [queue, setQueue] = useState<QueueRow[]>([]);
  const [lostFound, setLostFound] = useState<LostRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const [expCategory, setExpCategory] = useState('rent');
  const [expAmount, setExpAmount] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expDate, setExpDate] = useState('');

  const [eqName, setEqName] = useState('');
  const [eqType, setEqType] = useState('console');
  const [eqCondition, setEqCondition] = useState('good');
  const [eqWarranty, setEqWarranty] = useState('');
  const [eqRepair, setEqRepair] = useState('');

  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qStation, setQStation] = useState('PS5');
  const [qParty, setQParty] = useState('1');

  const [lafItem, setLafItem] = useState('');
  const [lafDesc, setLafDesc] = useState('');

  const loadItems = useCallback((resource: OpsTab) => {
    if (resource === 'wallet' || resource === 'hours') return Promise.resolve();
    const url = resource === 'reviews' ? '/api/platform?resource=reviews&admin=true' : `/api/platform?resource=${resource}`;
    return fetch(url)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || t('Could not load operations data.'));
        setLoadError('');
        if (resource === 'kitchen') setKitchen(data.items || []);
        else if (resource === 'expenses') setExpenses(data.items || []);
        else if (resource === 'equipment') setEquipment(data.items || []);
        else if (resource === 'queue') setQueue(data.items || []);
        else if (resource === 'lost_and_found') setLostFound(data.items || []);
        else if (resource === 'reviews') setReviews(data.reviews || []);
      })
      .catch((err) => setLoadError(errorMessage(err, t('Could not load operations data.'))))
      .finally(() => setLoading(false));
  }, [t]);

  useEffect(() => {
    void loadItems(subTab);
  }, [subTab, loadItems]);

  function selectTab(tab: OpsTab) {
    setLoading(true);
    setSearch('');
    setLimit(PAGE_SIZE);
    setCreating(false);
    setNotice(null);
    setReplyingId(null);
    setSubTab(tab);
  }

  const postAction = async (action: string, payload: unknown, successMessage: string, closeAfter = false) => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/platform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('Action failed.'));
      await loadItems(subTab);
      if (closeAfter) setCreating(false);
      setNotice({ text: successMessage });
    } catch (err) {
      setNotice({ text: errorMessage(err, t('Action failed.')), error: true });
    } finally {
      setSaving(false);
    }
  };

  const currentTabMeta = OPS_TABS.find((t) => t.id === subTab)!;
  const term = search.trim().toLowerCase();
  const filterList = <T,>(list: T[]): T[] => (term ? list.filter((item) => JSON.stringify(item).toLowerCase().includes(term)) : list);
  const filteredKitchen = filterList(kitchen);
  const filteredExpenses = filterList(expenses);
  const filteredEquipment = filterList(equipment);
  const filteredQueue = filterList(queue);
  const filteredLost = filterList(lostFound);
  const filteredReviews = filterList(reviews);
  const activeList = subTab === 'kitchen' ? filteredKitchen : subTab === 'expenses' ? filteredExpenses : subTab === 'equipment' ? filteredEquipment : subTab === 'queue' ? filteredQueue : subTab === 'lost_and_found' ? filteredLost : filteredReviews;

  if (creating && currentTabMeta.singular) {
    const handleCreate = (e: FormEvent) => {
      e.preventDefault();
      if (subTab === 'expenses') {
        void postAction('addExpense', { category: expCategory, amount: Number(expAmount), description: expDesc, expenseDate: expDate || undefined }, t('Expense recorded.'), true);
        setExpAmount('');
        setExpDesc('');
      } else if (subTab === 'equipment') {
        void postAction('addEquipment', { name: eqName, type: eqType, condition: eqCondition, warrantyUntil: eqWarranty || undefined, repairCost: eqRepair ? Number(eqRepair) : 0 }, t('Equipment added.'), true);
        setEqName('');
      } else if (subTab === 'queue') {
        void postAction('addQueue', { customerName: qName, phone: qPhone, stationType: qStation, partySize: Number(qParty) || 1 }, t('Added to queue.'), true);
        setQName('');
        setQPhone('');
      } else if (subTab === 'lost_and_found') {
        void postAction('addLostFound', { itemName: lafItem, description: lafDesc }, t('Lost & found item logged.'), true);
        setLafItem('');
        setLafDesc('');
      }
    };

    return (
      <div className="max-w-3xl space-y-5 sm:space-y-6">
        <EditorHeader
          title={t(`Add ${currentTabMeta.singular}`)}
          backLabel={t(`Back to ${currentTabMeta.label.toLowerCase()}`)}
          onBack={() => setCreating(false)}
          busy={saving}
        />
        <form onSubmit={handleCreate} className={`${panelClass} space-y-5 p-4 sm:p-6`}>
          {notice?.error && <Feedback error>{notice.text}</Feedback>}
          {subTab === 'expenses' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <CustomSelect
                label={t('Category')}
                value={expCategory}
                onChange={setExpCategory}
                options={[
                  { value: 'rent', label: t('Rent') },
                  { value: 'electricity', label: t('Electricity') },
                  { value: 'salary', label: t('Staff salary') },
                  { value: 'food', label: t('Food & drink stock') },
                  { value: 'equipment', label: t('Equipment & repair') },
                  { value: 'marketing', label: t('Marketing') },
                  { value: 'other', label: t('Other') },
                ]}
              />
              <AdminInput label={t('Amount (₹)')} type="number" min="1" required value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
              <AdminInput label={t('Expense date (YYYY-MM-DD, optional)')} value={expDate} onChange={(e) => setExpDate(e.target.value)} />
              <div className="sm:col-span-2">
                <AdminInput label={t('Description')} required value={expDesc} onChange={(e) => setExpDesc(e.target.value)} validate={validateRequired('a description')} />
              </div>
            </div>
          )}
          {subTab === 'equipment' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label={t('Equipment name')} required value={eqName} onChange={(e) => setEqName(e.target.value)} validate={validateRequired('an equipment name')} />
              <CustomSelect
                label={t('Type')}
                value={eqType}
                onChange={setEqType}
                options={[
                  { value: 'console', label: t('Console') },
                  { value: 'controller', label: t('Controller') },
                  { value: 'headset', label: t('Headset') },
                  { value: 'wheel', label: t('Racing wheel') },
                  { value: 'other', label: t('Other accessory') },
                ]}
              />
              <CustomSelect
                label={t('Condition')}
                value={eqCondition}
                onChange={setEqCondition}
                options={[
                  { value: 'good', label: t('Good') },
                  { value: 'repair', label: t('Needs repair') },
                  { value: 'retired', label: t('Retired') },
                ]}
              />
              <AdminInput label={t('Warranty until (YYYY-MM-DD, optional)')} value={eqWarranty} onChange={(e) => setEqWarranty(e.target.value)} />
              <AdminInput label={t('Last repair cost (₹, optional)')} type="number" min="0" value={eqRepair} onChange={(e) => setEqRepair(e.target.value)} />
            </div>
          )}
          {subTab === 'queue' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label={t('Customer name')} required value={qName} onChange={(e) => setQName(e.target.value)} validate={validateRequired('a customer name')} />
              <AdminInput label={t('Phone')} required value={qPhone} onChange={(e) => setQPhone(e.target.value)} validate={(v) => /^\d{10}$/.test(v.replace(/\D/g, '')) ? null : t('Enter a 10-digit mobile number.')} />
              <CustomSelect
                label={t('Station type')}
                value={qStation}
                onChange={setQStation}
                options={[
                  { value: 'PS5', label: 'PS5' },
                  { value: 'Xbox', label: 'Xbox' },
                  { value: 'Racing', label: t('Racing Sim') },
                  { value: 'PC', label: 'PC' },
                ]}
              />
              <AdminInput label={t('Party size')} type="number" min="1" max="20" value={qParty} onChange={(e) => setQParty(e.target.value)} />
            </div>
          )}
          {subTab === 'lost_and_found' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label={t('Item name')} required value={lafItem} onChange={(e) => setLafItem(e.target.value)} validate={validateRequired('an item name')} />
              <AdminInput label={t('Description / where found')} required value={lafDesc} onChange={(e) => setLafDesc(e.target.value)} validate={validateRequired('a description')} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 border-t border-(--ink-black)/15 pt-4">
            <ActionButton type="submit" disabled={saving}>
              {saving ? t('Saving…') : t(`Save ${currentTabMeta.singular}`)}
            </ActionButton>
            <ActionButton type="button" variant="ghost" onClick={() => setCreating(false)} disabled={saving}>
              {t('Cancel')}
            </ActionButton>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t('Operations')}
        description={t('Kitchen orders, expenses, equipment, queue, lost & found, reviews, wallet adjustments, and opening hours.')}
        action={currentTabMeta.singular ? t(`Add ${currentTabMeta.singular}`) : undefined}
        onAction={() => setCreating(true)}
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Operations sections')}>
        {OPS_TABS.map((tab) => (
          <ActionButton
            key={tab.id}
            role="tab"
            aria-selected={subTab === tab.id}
            size="sm"
            variant={subTab === tab.id ? 'primary' : 'secondary'}
            onClick={() => selectTab(tab.id)}
          >
            {t(tab.label)}
          </ActionButton>
        ))}
      </div>

      {subTab === 'wallet' && <WalletPanel />}
      {subTab === 'hours' && <HoursPanel />}

      {subTab !== 'wallet' && subTab !== 'hours' && (
      <section className={panelClass} aria-label={t(`${currentTabMeta.label} list`)} aria-busy={loading}>
        {loading && activeList.length === 0 ? (
          <div className="px-5 py-8" role="status">{t(`Loading ${currentTabMeta.label.toLowerCase()}…`)}</div>
        ) : loadError && activeList.length === 0 ? (
          <EmptyState
            title={t(`${currentTabMeta.label} couldn’t load`)}
            action={<ActionButton variant="secondary" onClick={() => void loadItems(subTab)}>{t('Try again')}</ActionButton>}
          >
            {loadError}
          </EmptyState>
        ) : (
          <>
            <div className="px-4 py-4 sm:px-5">
              <SearchField
                label={t(`Search ${currentTabMeta.label.toLowerCase()}`)}
                placeholder={t(`Search ${currentTabMeta.label.toLowerCase()}`)}
                value={search}
                onChange={(value) => { setSearch(value); setLimit(PAGE_SIZE); }}
              />
              {notice && (
                <div className="mt-3">
                  <Feedback error={notice.error}>{notice.text}</Feedback>
                </div>
              )}
            </div>

            {activeList.length ? (
              <ul className="divide-y divide-(--ink-black)/15 border-t border-(--ink-black)/15">
                {subTab === 'kitchen' && (activeList as KitchenRow[]).slice(0, limit).map((item) => (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                    <div className="min-w-0">
                      <h2 className="font-bold wrap-anywhere">{item.customer_name} · {formatRupees(item.total_amount)}</h2>
                      <p className="mt-0.5 text-sm text-(--ink-black)/75 wrap-anywhere">
                        {t(`Order #${item.id}`, `ऑर्डर #${item.id}`)} · {t(item.status)} · {t(item.payment_method || 'cash')}
                        {Array.isArray(item.items) && item.items.length ? ` · ${item.items.map((entry) => `${entry.quantity} x ${t(entry.name)}`).join(', ')}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                      <StatusBadge tone={item.status === 'served' ? 'live' : 'ready'}>{t(item.status)}</StatusBadge>
                      {(['pending', 'preparing', 'ready', 'served'] as const).map((st) => (
                        <ActionButton
                          key={st}
                          size="sm"
                          variant={item.status === st ? 'primary' : 'ghost'}
                          disabled={saving}
                          onClick={() => void postAction('updateKitchenStatus', { id: item.id, status: st }, t(`Order marked ${st}.`, `ऑर्डर ${t(st)} चिह्नित।`))}
                        >
                          {t(st)}
                        </ActionButton>
                      ))}
                    </div>
                  </li>
                ))}

                {subTab === 'expenses' && (activeList as ExpenseRow[]).slice(0, limit).map((item) => (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                    <div className="min-w-0">
                      <h2 className="font-bold wrap-anywhere capitalize">{t(item.category)} · {formatRupees(item.amount)}</h2>
                      <p className="mt-0.5 text-sm text-(--ink-black)/75 wrap-anywhere">{item.description}</p>
                    </div>
                    <StatusBadge tone="neutral">{new Date(item.created_at).toLocaleDateString(dateLocale())}</StatusBadge>
                  </li>
                ))}

                {subTab === 'equipment' && (activeList as EquipmentRow[]).slice(0, limit).map((item) => (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                    <div className="min-w-0">
                      <h2 className="font-bold wrap-anywhere">{item.name}</h2>
                      <p className="mt-0.5 text-sm text-(--ink-black)/75 wrap-anywhere">
                        {t(item.type)}
                        {item.warranty_until ? t(` · warranty until ${item.warranty_until}`, ` · वारंटी ${item.warranty_until} तक`) : ''}
                        {item.repair_cost ? t(` · last repair ${formatRupees(item.repair_cost)}`, ` · पिछली मरम्मत ${formatRupees(item.repair_cost)}`) : ''}
                      </p>
                    </div>
                    <StatusBadge tone={item.condition === 'good' ? 'live' : 'warning'}>{t(item.condition)}</StatusBadge>
                  </li>
                ))}

                {subTab === 'queue' && (activeList as QueueRow[]).slice(0, limit).map((item) => (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                    <div className="min-w-0">
                      <h2 className="font-bold wrap-anywhere">{item.customer_name} ({item.phone})</h2>
                      <p className="mt-0.5 text-sm text-(--ink-black)/75 wrap-anywhere">{t(item.station_type)} · {t(`party of ${item.party_size ?? 1}`, `${item.party_size ?? 1} लोगों का समूह`)}</p>
                    </div>
                    <StatusBadge tone={item.status === 'waiting' ? 'ready' : 'neutral'}>{t(item.status)}</StatusBadge>
                  </li>
                ))}

                {subTab === 'lost_and_found' && (activeList as LostRow[]).slice(0, limit).map((item) => (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                    <div className="min-w-0">
                      <h2 className="font-bold wrap-anywhere">{item.item_name}</h2>
                      <p className="mt-0.5 text-sm text-(--ink-black)/75 wrap-anywhere">{item.description}</p>
                    </div>
                    <StatusBadge tone={item.status === 'claimed' ? 'live' : 'warning'}>{t(item.status)}</StatusBadge>
                  </li>
                ))}

                {subTab === 'reviews' && (activeList as ReviewRow[]).slice(0, limit).map((item) => (
                  <li key={item.id} className="grid min-w-0 gap-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:px-5">
                    <div className="min-w-0">
                      <h2 className="font-bold wrap-anywhere">{item.gamer_tag || t('Player')} · {'★'.repeat(item.rating)}{'☆'.repeat(Math.max(0, 5 - item.rating))} · {t(item.category)}</h2>
                      <p className="mt-0.5 text-sm text-(--ink-black)/75 wrap-anywhere">{item.comment}</p>
                      {item.owner_reply && <p className="mt-1 text-sm wrap-anywhere"><strong>{t('Cafe reply:')}</strong> {item.owner_reply}</p>}
                      {replyingId === item.id && (
                        <div className="mt-2 flex flex-wrap items-end gap-2">
                          <div className="min-w-56 flex-1">
                            <AdminInput label={t('Reply')} value={replyText} onChange={(e) => setReplyText(e.target.value)} />
                          </div>
                          <ActionButton size="sm" disabled={saving || replyText.trim().length < 2} onClick={() => void postAction('replyReview', { id: item.id, reply: replyText.trim() }, t('Reply posted.')).then(() => { setReplyingId(null); setReplyText(''); })}>{t('Post reply')}</ActionButton>
                          <ActionButton size="sm" variant="ghost" onClick={() => setReplyingId(null)}>{t('Cancel')}</ActionButton>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                      {item.is_hidden && <StatusBadge tone="warning">{t('Hidden')}</StatusBadge>}
                      <ActionButton size="sm" variant="ghost" disabled={saving} onClick={() => { setReplyingId(item.id); setReplyText(item.owner_reply || ''); }}>{t('Reply')}</ActionButton>
                      <ActionButton size="sm" variant="ghost" disabled={saving} onClick={() => void postAction('hideReview', { id: item.id, hidden: !item.is_hidden }, item.is_hidden ? t('Review shown again.') : t('Review hidden.'))}>
                        {item.is_hidden ? t('Show') : t('Hide')}
                      </ActionButton>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="border-t border-(--ink-black)/15">
                <EmptyState
                  title={t(`No ${currentTabMeta.label.toLowerCase()} found`)}
                  action={search ? (
                    <ActionButton variant="secondary" size="sm" onClick={() => setSearch('')}>{t('Clear search')}</ActionButton>
                  ) : currentTabMeta.singular ? (
                    <ActionButton size="sm" onClick={() => setCreating(true)}>{t(`Add ${currentTabMeta.singular}`)}</ActionButton>
                  ) : undefined}
                >
                  {search ? t('Try another search term.') : t(`No ${currentTabMeta.label.toLowerCase()} entries yet.`)}
                </EmptyState>
              </div>
            )}
            <ListFooter shown={limit} total={activeList.length} onMore={() => setLimit((n) => n + PAGE_SIZE)} />
          </>
        )}
      </section>
      )}
    </div>
  );
}

function WalletPanel() {
  const t = useT();
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState('100');
  const [reason, setReason] = useState('');
  const [customer, setCustomer] = useState<{ name: string; email: string } | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<{ id: string; amount: number; type: string; reason?: string; created_at: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  async function lookup() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/wallet?email=${encodeURIComponent(email.trim())}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('Could not load that wallet.'));
      setCustomer(data.customer);
      setBalance(data.balance);
      setTransactions(data.transactions || []);
    } catch (err) {
      setNotice({ text: errorMessage(err, t('Could not load that wallet.')), error: true });
      setCustomer(null);
      setBalance(null);
    } finally {
      setBusy(false);
    }
  }

  async function adjust(direction: 1 | -1) {
    const value = Math.abs(Number(amount)) * direction;
    if (!Number.isInteger(value) || value === 0) {
      setNotice({ text: t('Enter a whole amount above ₹0.'), error: true });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), amount: value, reason: reason.trim() || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) throw new Error(data.error || t('Could not update the wallet.'));
      setBalance(data.balance);
      if (data.transaction) setTransactions((prev) => [data.transaction, ...prev]);
      setNotice({ text: t(`Wallet updated. New balance ${formatRupees(data.balance)}. Recorded with your staff account.`, `वॉलेट अपडेट हो गया। नया बैलेंस ${formatRupees(data.balance)}। आपके स्टाफ अकाउंट के साथ दर्ज किया गया।`) });
    } catch (err) {
      setNotice({ text: errorMessage(err, t('Could not update the wallet.')), error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${panelClass} space-y-4 p-4 sm:p-5`} aria-label={t('Wallet adjustments')}>
      <div>
        <h2 className="font-bold">{t('Customer wallet')}</h2>
        <p className="mt-0.5 text-sm text-(--ink-black)/75">{t('Look up a customer by email, then add or deduct money. Every manual change is saved with your name, the date, and the reason.')}</p>
      </div>
      {notice && <Feedback error={notice.error}>{notice.text}</Feedback>}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <AdminInput label={t('Customer email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <ActionButton type="button" variant="secondary" disabled={busy || !email.includes('@')} onClick={() => void lookup()} className="self-end">{t('Look up')}</ActionButton>
      </div>
      {customer && balance !== null && (
        <>
          <p className="text-sm"><strong>{customer.name}</strong> ({customer.email}) · {t('Balance:')} <strong>{formatRupees(balance)}</strong></p>
          <div className="grid gap-3 sm:grid-cols-3">
            <AdminInput label={t('Amount (₹)')} type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <AdminInput label={t('Reason (saved in audit log)')} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('Cash top-up at desk')} />
            <div className="flex items-end gap-2">
              <ActionButton type="button" disabled={busy} onClick={() => void adjust(1)}>{t('Add money')}</ActionButton>
              <ActionButton type="button" variant="secondary" disabled={busy} onClick={() => void adjust(-1)}>{t('Deduct')}</ActionButton>
            </div>
          </div>
          {transactions.length > 0 && (
            <ul className="divide-y divide-(--ink-black)/10 border-t border-(--ink-black)/15 pt-2">
              {transactions.slice(0, 8).map((tx) => (
                <li key={tx.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="min-w-0 truncate">{tx.reason || t(tx.type)} · {new Date(tx.created_at).toLocaleString(dateLocale())}</span>
                  <span className="font-bold tabular-nums">{tx.amount >= 0 ? '+' : '-'}{formatRupees(Math.abs(tx.amount))}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

type DayHours = { open: string; close: string; closed: boolean };

function HoursPanel() {
  const t = useT();
  const [disabled, setDisabled] = useState('false');
  const [holidays, setHolidays] = useState('');
  const [days, setDays] = useState<Record<string, DayHours>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/cafe-data')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const settings = (data.settings?.businessSettings ?? {}) as { bookingsDisabled?: boolean; holidays?: string[]; days?: Record<string, DayHours> };
        setDisabled(settings.bookingsDisabled ? 'true' : 'false');
        setHolidays((settings.holidays ?? []).join(', '));
        setDays(settings.days ?? {});
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const cleanedDays: Record<string, DayHours> = {};
      for (const day of WEEKDAYS) {
        const value = days[day.key];
        if (value && (value.closed || value.open || value.close)) {
          cleanedDays[day.key] = { open: value.open || '10:30', close: value.close || '23:30', closed: Boolean(value.closed) };
        }
      }
      const value = {
        bookingsDisabled: disabled === 'true',
        holidays: holidays.split(',').map((item) => item.trim()).filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item)),
        days: cleanedDays,
      };
      const res = await fetch('/api/cafe-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setSetting', payload: { key: 'businessSettings', value } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('Could not save hours.'));
      setNotice({ text: disabled === 'true' ? t('Saved. Online bookings are now disabled (emergency lock on).') : t('Opening hours saved.') });
    } catch (err) {
      setNotice({ text: errorMessage(err, t('Could not save hours.')), error: true });
    } finally {
      setBusy(false);
    }
  }

  function setDay(key: string, patch: Partial<DayHours>) {
    setDays((prev) => ({ ...prev, [key]: { ...(prev[key] ?? { open: '10:30', close: '23:30', closed: false }), ...patch } }));
  }

  return (
    <form onSubmit={save} className={`${panelClass} space-y-4 p-4 sm:p-5`} aria-label={t('Opening hours and booking lock')}>
      <div>
        <h2 className="font-bold">{t('Opening hours & booking lock')}</h2>
        <p className="mt-0.5 text-sm text-(--ink-black)/75">{t('Set per-day hours (24-hour HH:MM), holidays, or disable online bookings. Defaults are 10:30 to 23:30 daily.')}</p>
      </div>
      {notice && <Feedback error={notice.error}>{notice.text}</Feedback>}
      <div className="grid gap-3 sm:grid-cols-2">
        <CustomSelect
          label={t('Online bookings')}
          value={disabled}
          onChange={setDisabled}
          options={[
            { value: 'false', label: t('Enabled') },
            { value: 'true', label: t('Disabled (emergency lock)') },
          ]}
        />
        <AdminInput label={t('Holidays (YYYY-MM-DD, comma separated)')} value={holidays} onChange={(e) => setHolidays(e.target.value)} placeholder="2026-01-26, 2026-08-15" />
      </div>
      <div className="grid gap-2.5">
        {WEEKDAYS.map((day) => {
          const value = days[day.key];
          return (
            <div key={day.key} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[8rem_1fr_1fr_10rem]">
              <span className="pb-3 text-sm font-bold">{t(day.label)}</span>
              <AdminInput label={t('Open (HH:MM)')} value={value?.open ?? ''} placeholder="10:30" disabled={value?.closed} onChange={(e) => setDay(day.key, { open: e.target.value })} />
              <AdminInput label={t('Close (HH:MM)')} value={value?.close ?? ''} placeholder="23:30" disabled={value?.closed} onChange={(e) => setDay(day.key, { close: e.target.value })} />
              <CustomSelect
                label={t('Day')}
                value={value?.closed ? 'closed' : 'open'}
                onChange={(next) => setDay(day.key, { closed: next === 'closed' })}
                options={[{ value: 'open', label: t('Open') }, { value: 'closed', label: t('Closed') }]}
              />
            </div>
          );
        })}
      </div>
      <ActionButton type="submit" disabled={busy}>{busy ? t('Saving…') : t('Save hours')}</ActionButton>
    </form>
  );
}
