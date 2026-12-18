'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, DoorOpen, Gamepad2, RefreshCw } from 'lucide-react';
import { getCafeClock, getBookingRange, formatMinutesToTime } from '@/lib/slots';
import { dateLocale } from '@/lib/format';
import type { GamingStation, Reservation } from '@/types';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { WalkInForm } from './WalkInForm';
import {
  ActionButton, EditorHeader, EmptyState, Feedback, ListFooter, PAGE_SIZE, SearchField, SectionHeader, StatusBadge,
  panelClass, type ConfirmAction,
} from './admin-ui';
import { errorMessage, jsonRequest, requestJson } from './admin-request';
import { useT } from '@/context/LangContext';

const FILTERS = [
  { id: 'all', label: 'All statuses' },
  { id: 'waiting', label: 'To check in' },
  { id: 'active', label: 'In session' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
] as const;
type StatusFilter = typeof FILTERS[number]['id'];
const DATE_FILTERS = [
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'all', label: 'All dates' },
];
const STATUS_FILTER_OPTIONS = FILTERS.map(({ id, label }) => ({ value: id, label }));

const STATUS = {
  held: { label: 'Held', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'ready' },
  active: { label: 'In session', tone: 'live' },
  completed: { label: 'Completed', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
} as const;

const fullDateFor = (locale: string) => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortDateFor = (locale: string) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const formatDate = (date: string, full = false) => {
  const value = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(value.getTime())) return date;
  const locale = dateLocale();
  return (full ? fullDateFor(locale) : shortDateFor(locale)).format(value);
};
const waiting = (booking: Reservation) => booking.status === 'held' || booking.status === 'confirmed';
const deskOrder = (booking: Reservation) => booking.status === 'active' ? 0 : waiting(booking) ? 1 : 2;
const rowGrid = 'xl:grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.15fr)_minmax(0,.95fr)_6.75rem_10.5rem] xl:items-center';

export function AdminBookings({ stations, cafeLoading, cafeError, retryCafe, confirm }: {
  stations: GamingStation[];
  cafeLoading: boolean;
  cafeError: string;
  retryCafe: () => void;
  confirm: ConfirmAction;
}) {
  const t = useT();
  const [bookings, setBookings] = useState<Reservation[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState('today');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [adding, setAdding] = useState(false);
  const [walkInSaving, setWalkInSaving] = useState(false);
  const [today, setToday] = useState(() => getCafeClock().date);
  const [cafeNow, setCafeNow] = useState(() => ({ ...getCafeClock(), ms: Date.now() }));

  useEffect(() => {
    const timer = window.setInterval(() => setCafeNow({ ...getCafeClock(), ms: Date.now() }), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const load = useCallback((signal?: AbortSignal) => (
    requestJson<{ bookings: Reservation[] }>('/api/bookings?all=true', t('Couldn’t load bookings. Try again.'), { signal })
      .then((data) => {
        if (signal?.aborted) return;
        setBookings(data.bookings);
        setToday(getCafeClock().date);
        setLoadError('');
      })
      .catch((error) => {
        if (!signal?.aborted) setLoadError(errorMessage(error, t('Couldn’t load bookings. Try again.')));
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

  function refresh() {
    setLoading(true);
    setFeedback(null);
    void load();
  }

  function clearFilters() {
    setSearch('');
    setStatus('all');
    setLimit(PAGE_SIZE);
  }

  async function patchBooking(booking: Reservation, patch: Record<string, unknown>, successText: string) {
    setSavingId(booking.id);
    setFeedback(null);
    try {
      const data = await requestJson<{ booking?: Reservation; receiptId?: string; total?: number }>(
        '/api/bookings',
        t('Couldn’t update this booking. Try again.'),
        jsonRequest('PATCH', { id: booking.id, ...patch }),
      );
      setBookings((prev) => prev?.map((item) => {
        if (item.id !== booking.id) return item;
        if (data.booking) return data.booking;
        if (patch.status) return { ...item, status: patch.status as Reservation['status'] };
        return item;
      }) ?? null);
      const receiptNote = data.receiptId ? t(` Receipt ${data.receiptId} for ₹${data.total ?? 0}.`, ` रसीद ${data.receiptId}, ₹${data.total ?? 0}।`) : '';
      setFeedback({ text: t(`${booking.gamerName || booking.id}: ${successText}.${receiptNote}`, `${booking.gamerName || booking.id}: ${successText}।${receiptNote}`) });
    } catch (error) {
      setFeedback({ error: true, text: errorMessage(error, t('Couldn’t update this booking. Try again.')) });
    } finally {
      setSavingId(null);
    }
  }

  function changeStatus(booking: Reservation, next: Reservation['status']) {
    if (next === 'completed') return patchBooking(booking, { action: 'end', paymentMethod: 'cash' }, t('session finished, receipt created (cash)'));
    if (next === 'active') return patchBooking(booking, { action: 'start' }, t('checked in'));
    return patchBooking(booking, { status: next }, t(STATUS[next].label));
  }

  const available = bookings ?? [];
  const todaysBookings = available.filter((booking) => booking.date === today);
  const stats = [
    { label: t('On the schedule'), value: todaysBookings.filter((booking) => booking.status !== 'cancelled').length, icon: CalendarDays },
    { label: t('To check in'), value: todaysBookings.filter(waiting).length, icon: DoorOpen },
    { label: t('In session'), value: todaysBookings.filter((booking) => booking.status === 'active').length, icon: Gamepad2 },
  ];
  const term = search.trim().toLowerCase().replace(/^#/, '');
  const phoneTerm = /^[+\d\s()-]+$/.test(term) ? term.replace(/\D/g, '') : '';
  const filtered = available.filter((booking) => {
    const matchesDate = dateFilter === 'all' || (dateFilter === 'today' ? booking.date === today : booking.date > today);
    const matchesStatus = status === 'all' || (status === 'waiting' ? waiting(booking) : booking.status === status);
    const station = booking.stationName || stations.find((item) => item.id === booking.stationId)?.name;
    const matchesSearch = !term || [booking.gamerName, booking.gamerTag, booking.id, station, booking.date]
      .some((value) => value?.toLowerCase().includes(term)) || Boolean(phoneTerm && booking.phone.replace(/\D/g, '').includes(phoneTerm));
    return matchesDate && matchesStatus && matchesSearch;
  }).sort((a, b) => {
    if (dateFilter === 'all') return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    return a.date.localeCompare(b.date) || deskOrder(a) - deskOrder(b) || (getBookingRange(a.timeSlot, a.durationHours)?.start ?? 0) - (getBookingRange(b.timeSlot, b.durationHours)?.start ?? 0);
  });
  const hasFilters = Boolean(term) || status !== 'all';
  const busy = loading || savingId !== null || walkInSaving;

  function closeWalkIn() {
    setAdding(false);
    requestAnimationFrame(() => document.getElementById('new-walk-in-trigger')?.focus());
  }

  if (adding) {
    return (
      <div className="max-w-3xl space-y-5 sm:space-y-6">
        <EditorHeader title={t('New walk-in')} description={t('Add the player and choose a station to start their session now.')} backLabel={t('Back to bookings')} onBack={closeWalkIn} busy={walkInSaving} />
        <WalkInForm
          stations={stations}
          blockedStationIds={new Set(available.filter((booking) => booking.status === 'active' && booking.date === today).map((booking) => booking.stationId))}
          cafeLoading={cafeLoading}
          cafeError={cafeError}
          retryCafe={retryCafe}
          queueBusy={loading || savingId !== null}
          onCancel={closeWalkIn}
          onSaving={setWalkInSaving}
          onCreated={(booking) => {
            setBookings((prev) => [booking, ...(prev ?? []).filter((item) => item.id !== booking.id)]);
            closeWalkIn();
            setToday(booking.date);
            setDateFilter('today');
            clearFilters();
            setFeedback({ text: t(`${booking.gamerName || 'Player'} checked in. Booking ${booking.id}${booking.passPin ? `, PIN ${booking.passPin}` : ''}.`, `${booking.gamerName || t('Player')} चेक-इन हो गया। बुकिंग ${booking.id}${booking.passPin ? `, PIN ${booking.passPin}` : ''}।`) });
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <SectionHeader title={t('Bookings')} description={t('Check players in, start walk-ins, and finish sessions.')} action={t('New walk-in')} actionId="new-walk-in-trigger" onAction={() => setAdding(true)} />

      <section aria-label={t('Front desk summary')} className={`${panelClass} overflow-hidden`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-(--ink-black)/15 px-4 py-2.5 sm:px-5">
          <h2 className="text-sm font-bold">{t('Today at the desk')}</h2>
          <time dateTime={today} className="text-xs font-medium text-(--ink-black)/70 sm:text-sm">{formatDate(today, true)}</time>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-(--ink-black)/15">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="grid min-w-0 content-start gap-1.5 px-3 py-3 sm:px-5 sm:py-4">
              <dt className="row-start-2 text-xs font-semibold leading-tight text-(--ink-black)/75 sm:text-sm">{label}</dt>
              <dd className="row-start-1 flex items-center gap-2 font-dela text-xl tabular-nums sm:text-2xl">
                <Icon size={17} strokeWidth={1.8} className="shrink-0 text-(--ink-black)/75" aria-hidden="true" />{bookings ? value : '–'}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${panelClass} scroll-mt-40 lg:scroll-mt-20`} aria-labelledby="booking-queue-heading" aria-busy={loading}>
        <div className="space-y-3 px-4 pt-3 pb-4 sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="booking-queue-heading" tabIndex={-1} className="scroll-mt-40 text-xl font-bold tracking-tight lg:scroll-mt-20">{t('Booking queue')}</h2>
            <ActionButton variant="ghost" size="sm" onClick={refresh} disabled={busy} className="px-2!">
              <RefreshCw size={15} className={loading ? 'motion-safe:animate-spin' : undefined} aria-hidden="true" />
              {loading ? t('Refreshing…') : t('Refresh')}
            </ActionButton>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-3">
            <div className="min-w-0 max-sm:col-span-2"><SearchField label={t('Search bookings')} placeholder={t('Search name, phone or booking ID')} value={search} onChange={(value) => { setSearch(value); setLimit(PAGE_SIZE); }} /></div>
            <CustomSelect ariaLabel={t('Booking date')} value={dateFilter} onChange={(value) => { setDateFilter(value); setLimit(PAGE_SIZE); }} options={DATE_FILTERS.map((option) => ({ ...option, label: t(option.label) }))} />
            <CustomSelect className="sm:hidden" ariaLabel={t('Booking status')} value={status} onChange={(value) => { setStatus(value as StatusFilter); setLimit(PAGE_SIZE); }} options={STATUS_FILTER_OPTIONS.map((option) => ({ ...option, label: t(option.label) }))} />
          </div>
          <div role="group" aria-label={t('Booking status')} className="hidden flex-wrap gap-1.5 sm:flex">
            {FILTERS.map((filter) => (
              <ActionButton key={filter.id} variant="ghost" size="sm" aria-pressed={status === filter.id} onClick={() => { setStatus(filter.id); setLimit(PAGE_SIZE); }} className={`rounded-lg! px-2.5! text-xs! sm:text-sm! ${status === filter.id ? 'border-(--ink-black)! bg-(--ink-black)! text-(--bg-paper)!' : 'border-(--ink-black)/15! hover:border-(--ink-black)/40!'}`}>
                {t(filter.label)}
              </ActionButton>
            ))}
          </div>
          {feedback && <Feedback error={feedback.error}>{feedback.text}</Feedback>}
          {loadError && bookings && <Feedback error>{loadError} {t('You’re seeing the last loaded bookings.')}</Feedback>}
        </div>

        {!bookings && loading ? (
          <div role="status" className="space-y-3 border-t border-(--ink-black)/15 px-4 py-5 sm:px-5">
            <span className="sr-only">{t('Loading bookings')}</span>
            {[0, 1, 2].map((line) => <div key={line} className="h-11 rounded-lg bg-(--bg-paper) motion-safe:animate-pulse" />)}
          </div>
        ) : loadError && !bookings ? (
          <div className="border-t border-(--ink-black)/15">
            <EmptyState title={t('Bookings couldn’t load')} action={<ActionButton variant="secondary" onClick={refresh}>{t('Try again')}</ActionButton>}>{loadError}</EmptyState>
          </div>
        ) : filtered.length === 0 ? (
          <div className="border-t border-(--ink-black)/15">
            <EmptyState title={hasFilters ? t('No matching bookings') : dateFilter === 'today' ? t('No bookings for today') : dateFilter === 'upcoming' ? t('No upcoming bookings') : t('No bookings yet')} action={
              hasFilters ? <ActionButton variant="secondary" onClick={clearFilters}>{t('Clear filters')}</ActionButton> :
              dateFilter !== 'all' ? <ActionButton variant="secondary" onClick={() => { setDateFilter('all'); setLimit(PAGE_SIZE); }}>{t('View all dates')}</ActionButton> : undefined
            }>{hasFilters ? t('Try a different search or status.') : dateFilter !== 'all' ? t('Change the date range to see other reservations.') : t('Online reservations and walk-ins will appear here.')}</EmptyState>
          </div>
        ) : (
          <div role="table" aria-label={t('Reservations')} className="border-t border-(--ink-black)/15">
            <div role="row" className={`${rowGrid} gap-3 bg-(--bg-paper)/70 px-5 py-2.5 text-xs font-bold text-(--ink-black)/75 max-xl:sr-only`}>
              {['Player', 'Station', 'Time', 'Status', 'Actions'].map((heading) => <span key={heading} role="columnheader">{t(heading)}</span>)}
            </div>
            {filtered.slice(0, limit).map((booking) => (
              <BookingRow key={booking.id} booking={booking} stationName={stations.find((station) => station.id === booking.stationId)?.name} disabled={busy} saving={savingId === booking.id} onChange={changeStatus} onPatch={patchBooking} cafeNow={cafeNow} confirm={confirm} />
            ))}
          </div>
        )}
        <ListFooter shown={limit} total={filtered.length} onMore={() => setLimit((value) => value + PAGE_SIZE)} />
      </section>
    </div>
  );
}

function BookingRow({ booking, stationName, disabled, saving, onChange, onPatch, cafeNow, confirm }: {
  booking: Reservation;
  stationName?: string;
  disabled: boolean;
  saving: boolean;
  onChange: (booking: Reservation, status: Reservation['status']) => void;
  onPatch: (booking: Reservation, patch: Record<string, unknown>, successText: string) => void;
  cafeNow: { date: string; minutes: number; ms: number };
  confirm: ConfirmAction;
}) {
  const t = useT();
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const player = booking.gamerName || booking.gamerTag || t('Guest player');
  const status = STATUS[booking.status];
  const range = getBookingRange(booking.timeSlot, booking.durationHours);
  const canCheckIn = waiting(booking);
  const inSession = booking.status === 'active';
  const paused = Boolean(booking.sessionPausedAt);
  const isToday = booking.date === cafeNow.date;
  const nowMinutes = cafeNow.minutes;
  const elapsedMinutes = inSession && booking.sessionStartedAt ? Math.max(0, Math.floor((cafeNow.ms - Date.parse(booking.sessionStartedAt)) / 60000)) : null;
  const remainingMinutes = inSession && !paused && isToday && range ? range.end - nowMinutes : null;
  const expiringSoon = remainingMinutes !== null && remainingMinutes > 0 && remainingMinutes <= 10;
  const overdue = remainingMinutes !== null && remainingMinutes <= 0;
  const bookingFeeCredit = (booking.playerCount ?? 1) * 49;

  return (
    <div role="row" className={`${rowGrid} grid grid-cols-2 gap-x-3 gap-y-3 border-t border-(--ink-black)/12 px-4 py-4 first-of-type:border-t-0 sm:px-5 xl:py-3.5`}>
      <div role="cell" className="min-w-0 max-xl:col-start-1 max-xl:row-start-1">
        <div className="break-words text-base leading-tight font-bold">{player}</div>
        <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-(--ink-black)/75 sm:text-sm">
          {booking.phone && <a href={`tel:${booking.phone}`} className="break-all underline decoration-(--ink-black)/35 underline-offset-2 hover:decoration-current max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">{booking.phone}</a>}
          {booking.gamerTag && booking.gamerTag !== player && <span className="break-all max-xl:inline-flex max-xl:min-h-11 max-xl:items-center">{booking.gamerTag}</span>}
        </div>
      </div>
      <div role="cell" className="min-w-0">
        <span className="mb-0.5 block text-xs font-semibold text-(--ink-black)/65 xl:sr-only">{t('Station')}</span>
        <div className="break-words text-sm font-semibold">{t(booking.stationName || stationName || 'Station unavailable')}</div>
        <div className="mt-0.5 break-all text-xs tabular-nums text-(--ink-black)/75">
          {booking.id}
          {booking.passPin && <span className="inline-block whitespace-nowrap">&nbsp;· PIN {booking.passPin}</span>}
          <span className="inline-block whitespace-nowrap">&nbsp;· {t(`₹${bookingFeeCredit} fee credit`, `₹${bookingFeeCredit} शुल्क क्रेडिट`)}</span>
        </div>
      </div>
      <div role="cell" className="min-w-0">
        <span className="mb-0.5 block text-xs font-semibold text-(--ink-black)/65 xl:sr-only">{t('Time')}</span>
        <div className="break-words text-sm font-semibold tabular-nums">{range ? t(`${formatMinutesToTime(range.start)} to ${formatMinutesToTime(range.end)}`, `${formatMinutesToTime(range.start)} से ${formatMinutesToTime(range.end)}`) : booking.timeSlot}</div>
        <time dateTime={booking.date} className="mt-0.5 block text-xs text-(--ink-black)/75">{formatDate(booking.date)}</time>
      </div>
      <div role="cell" className="flex min-w-0 flex-wrap items-center gap-1.5 max-xl:col-start-2 max-xl:row-start-1 max-xl:self-start max-xl:justify-self-end">
        <StatusBadge tone={status.tone}>{t(status.label)}</StatusBadge>
        {paused && <StatusBadge tone="warning">{t('Paused')}</StatusBadge>}
        {expiringSoon && <StatusBadge tone="warning">{t(`Expiring in ${remainingMinutes}m`, `${remainingMinutes} मिनट में खत्म`)}</StatusBadge>}
        {overdue && <StatusBadge tone="warning">{t('Over time')}</StatusBadge>}
        {inSession && elapsedMinutes !== null && <StatusBadge tone="neutral">{t(`${elapsedMinutes}m elapsed`, `${elapsedMinutes} मिनट बीते`)}</StatusBadge>}
      </div>
      <div role="cell" className="min-w-0 empty:hidden max-xl:col-span-2 max-xl:row-start-3 xl:empty:block">
        {(canCheckIn || inSession) && (
          <div className="flex flex-wrap items-center gap-1.5 xl:gap-1">
            {canCheckIn && (
              <ActionButton variant="acid" size="sm" disabled={disabled} aria-label={t(`Check in ${player}`, `${player} को चेक-इन करें`)} onClick={() => onChange(booking, 'active')} className="px-2.5!">
                {saving ? t('Saving…') : t('Check in')}
              </ActionButton>
            )}
            {inSession && (
              <>
                <ActionButton variant="secondary" size="sm" disabled={disabled} aria-label={t(`${paused ? 'Resume' : 'Pause'} session for ${player}`, `${player} का सेशन ${paused ? 'जारी रखें' : 'रोकें'}`)} onClick={() => onPatch(booking, { action: paused ? 'resume' : 'pause' }, paused ? t('session resumed') : t('session paused'))} className="px-2.5!">
                  {paused ? t('Resume') : t('Pause')}
                </ActionButton>
                <ActionButton variant="ghost" size="sm" disabled={disabled} aria-label={t(`Extend session for ${player} by 30 minutes`, `${player} का सेशन 30 मिनट बढ़ाएँ`)} onClick={() => onPatch(booking, { action: 'extend', extendHours: 0.5 }, t('extended by 30 minutes'))} className="px-2!">+30m</ActionButton>
                <ActionButton variant="ghost" size="sm" disabled={disabled} aria-label={t(`Extend session for ${player} by 1 hour`, `${player} का सेशन 1 घंटा बढ़ाएँ`)} onClick={() => onPatch(booking, { action: 'extend', extendHours: 1 }, t('extended by 1 hour'))} className="px-2!">+1h</ActionButton>
                <CustomSelect ariaLabel={t('Payment method')} value={paymentMethod} onChange={setPaymentMethod} options={[
                  { value: 'cash', label: t('Cash') },
                  { value: 'upi', label: t('UPI') },
                  { value: 'card', label: t('Card') },
                  { value: 'wallet', label: t('Wallet') },
                ]} />
                <ActionButton variant="secondary" size="sm" disabled={disabled} aria-label={t(`Finish session for ${player}`, `${player} का सेशन खत्म करें`)} onClick={() => confirm({
                  title: t('Finish session?'), message: t(`This ends ${player}’s session (${booking.id}), applies the ₹${bookingFeeCredit} booking fee credit, and creates a receipt paid by ${paymentMethod}.`, `यह ${player} का सेशन (${booking.id}) खत्म करता है, ₹${bookingFeeCredit} बुकिंग शुल्क क्रेडिट लगाता है और ${t(paymentMethod)} से भुगतान की रसीद बनाता है।`),
                  label: t('Finish session'), run: () => void onPatch(booking, { action: 'end', paymentMethod }, t('session finished')),
                })} className="px-2.5!">
                  {saving ? t('Saving…') : t('Finish')}
                </ActionButton>
              </>
            )}
            <ActionButton variant="ghost" size="sm" disabled={disabled} aria-label={t(`Cancel booking for ${player}`, `${player} की बुकिंग रद्द करें`)} className="px-1.5! text-(--status-danger-ink)! hover:bg-(--status-danger-bg)!" onClick={() => confirm({
              title: t('Cancel booking?'), message: t(`This will cancel ${player}’s reservation (${booking.id}) and free the time slot.`, `यह ${player} का आरक्षण (${booking.id}) रद्द करेगा और समय स्लॉट खाली कर देगा।`),
              label: t('Cancel booking'), run: () => void onChange(booking, 'cancelled'),
            })}>{t('Cancel')}</ActionButton>
          </div>
        )}
      </div>
    </div>
  );
}
