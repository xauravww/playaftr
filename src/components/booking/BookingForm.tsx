'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import type { Booking, BookingAddon, GamingStation, StationCategory } from '@/types';
import type { AuthUser } from '@/components/ui/AuthGate';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { FormButton, FormFeedback, FormInput, formPanelClass } from '@/components/ui/FormControls';
import { calculateBookingAmounts, type PromoCode } from '@/lib/booking-pricing';
import { dateLocale, formatRupees, formatShortDate } from '@/lib/format';
import { formatDuration, formatMinutesToTime, formatTimeRange, getAvailableSlots, getCafeClock, parseTimeToMinutes, CLOSE_MINUTES, TIME_SLOTS } from '@/lib/slots';
import { BookingExtras } from './BookingExtras';
import { useLang, useT } from '@/context/LangContext';

const stationTypes: Record<StationCategory, string> = {
  'god-pc': 'Gaming PC', 'pro-pc': 'Gaming PC', ps5: 'PS5 console', 'sim-racing': 'Racing simulator', vr: 'VR booth', 'vip-lounge': 'Private room',
};
const nameError = (value: string) => value.trim() ? null : 'Enter your name.';
const phoneError = (value: string) => /^\d{10}$/.test(value) ? null : 'Enter a 10-digit mobile number.';
const normalizePhone = (value: string) => value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

const DATE_STRIP_DAYS = 14;

function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

type BookedRange = { timeSlot: string; durationHours: number };
type Availability = { key: string; byStation: Record<string, BookedRange[] | null> };
type SlotRange = { anchor: number; end: number };

export function BookingForm({ user, onSaving, onBooked }: {
  user: AuthUser;
  onSaving?: (saving: boolean) => void;
  onBooked: (booking: Booking) => void;
}) {
  const t = useT();
  const { lang } = useLang();
  const { stations, foodMenu, selectedStationForBooking, createBooking } = useGamingCafe();
  const [stationId, setStationId] = useState('');
  const [date, setDate] = useState(() => getCafeClock().date);
  const [range, setRange] = useState<SlotRange | null>(null);
  const [playerCount, setPlayerCount] = useState(1);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(() => normalizePhone(user.phone ?? ''));
  const [notes, setNotes] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [promo, setPromo] = useState<PromoCode | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const bookable = stations.filter((station) => station.status !== 'maintenance');
  const bookableIds = bookable.map((station) => station.id).join(',');
  const preferred = stationId || selectedStationForBooking?.id || '';
  const station = bookable.find((item) => item.id === preferred) ?? bookable[0];
  const selectedId = station?.id ?? '';
  const key = `${date}:${refresh}:${bookableIds}`;
  const snapshot = availability?.key === key ? availability.byStation : undefined;
  const now = getCafeClock();
  const today = now.date;
  const tomorrow = addDays(today, 1);
  const earliest = date === today ? now.minutes : undefined;
  const selectedBooked = snapshot && selectedId ? snapshot[selectedId] : undefined;
  const availableSlots = Array.isArray(selectedBooked) && date >= today ? getAvailableSlots(selectedBooked, earliest) : [];
  const freeByTime = new Map(availableSlots.map((item) => [item.time, item]));
  const rangeStart = range ? Math.min(range.anchor, range.end) : -1;
  const rangeEnd = range ? Math.max(range.anchor, range.end) : -1;
  const rangeTimes = range ? TIME_SLOTS.slice(rangeStart, rangeEnd + 1) : [];
  const rangeValid = Boolean(station && range && snapshot !== undefined && rangeTimes.length > 0 && rangeTimes.every((time) => freeByTime.has(time)));
  const startTime = rangeValid ? TIME_SLOTS[rangeStart] : '';
  const durationHours = rangeValid ? rangeTimes.length * 0.5 : 0;
  const ready = Boolean(rangeValid && station && snapshot !== undefined && Array.isArray(selectedBooked));
  const menu = foodMenu.filter((item) => !item.isSoldOut);
  const items: BookingAddon[] = menu.filter((item) => quantities[item.id] > 0).map(({ id, name, price }) => ({ id, name, price, quantity: quantities[id] }));
  const stationCost = ready && station ? station.hourlyRate * durationHours : 0;
  const foodCost = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { discount, totalAmount } = calculateBookingAmounts(stationCost, foodCost, ready ? promo : null);

  const dates = Array.from({ length: DATE_STRIP_DAYS }, (_, index) => addDays(today, index));
  const weekdayFormat = new Intl.DateTimeFormat(dateLocale(), { weekday: 'short', timeZone: 'UTC' });
  const dayFormat = new Intl.DateTimeFormat(dateLocale(), { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const dateLabel = (isoDate: string) => {
    if (isoDate === today) return t('Today');
    if (isoDate === tomorrow) return t('Tomorrow');
    return weekdayFormat.format(new Date(`${isoDate}T00:00:00Z`));
  };

  useEffect(() => {
    const ids = bookableIds ? bookableIds.split(',') : [];
    if (!ids.length) return;
    const controller = new AbortController();
    Promise.all(ids.map(async (id) => {
      try {
        const query = new URLSearchParams({ stationId: id, date });
        const response = await fetch(`/api/bookings?${query}`, { signal: controller.signal, cache: 'no-store' });
        const data = response.ok ? await response.json() : null;
        return [id, Array.isArray(data?.slots) ? data.slots : null] as const;
      } catch {
        return [id, null] as const;
      }
    })).then((entries) => {
      if (!controller.signal.aborted) setAvailability({ key, byStation: Object.fromEntries(entries) });
    });
    return () => controller.abort();
  }, [date, key, bookableIds]);

  function changeDate(nextDate: string) {
    if (nextDate === date) return;
    setDate(nextDate);
    setRange(null);
    setError('');
  }

  function selectStation(id: string) {
    if (submitting || id === selectedId) return;
    setStationId(id);
    setRange(null);
    setError('');
  }

  function freeCountFor(item: GamingStation) {
    const booked = snapshot?.[item.id];
    if (!Array.isArray(booked) || date < today) return null;
    return getAvailableSlots(booked, earliest).length;
  }

  function clickSlot(index: number) {
    if (submitting) return;
    const time = TIME_SLOTS[index];
    if (!freeByTime.has(time)) return;
    setError('');
    if (!range) {
      setRange({ anchor: index, end: index });
      return;
    }
    if (range.anchor === index && range.end === index) {
      setRange(null);
      return;
    }
    const low = Math.min(range.anchor, index);
    const high = Math.max(range.anchor, index);
    let connected = true;
    for (let position = low; position <= high; position += 1) {
      if (!freeByTime.has(TIME_SLOTS[position])) {
        connected = false;
        break;
      }
    }
    if (!connected) {
      setRange({ anchor: index, end: index });
      return;
    }
    setRange({ anchor: range.anchor, end: index });
  }

  function changeQuantity(id: string, delta: number) {
    setQuantities((previous) => {
      const next = { ...previous };
      const quantity = (previous[id] ?? 0) + delta;
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setError('');
    if (submitting || !station || !ready) return;
    const currentClock = getCafeClock();
    if (date < currentClock.date || (date === currentClock.date && (parseTimeToMinutes(startTime) ?? 0) < currentClock.minutes)) {
      setRange(null);
      setError(t('That start time has passed. Choose another time.'));
      return;
    }
    if (nameError(name) || phoneError(phone)) {
      const firstInvalid = event.currentTarget.elements.namedItem(nameError(name) ? 'gamerName' : 'phone');
      if (firstInvalid instanceof HTMLInputElement) firstInvalid.focus();
      return;
    }

    setSubmitting(true);
    onSaving?.(true);
    try {
      const booking = await createBooking({ gamerName: name.trim(), phone, email: user.email, stationId: station.id, date, timeSlot: startTime, durationHours, playerCount, foodItems: items, discountCode: promo ?? undefined, specialRequests: notes.trim() || undefined });
      onBooked(booking);
    } catch (requestError) {
      setError(requestError instanceof Error && requestError.message !== 'Failed to fetch' ? requestError.message : t('Couldn’t confirm your booking. Check your connection and try again.'));
      setRefresh((value) => value + 1);
    } finally {
      onSaving?.(false);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate aria-label={t('Book a gaming slot')} aria-busy={submitting} className="space-y-5">
      <section className={`${formPanelClass} space-y-4 p-4 sm:p-5`} aria-labelledby="session-details">
        <div>
          <h2 id="session-details" className="text-xl font-bold tracking-tight">{t('Session details')}</h2>
          <p className="mt-0.5 text-sm text-(--ink-black)/75">{t('Pick a date, a station and free time slots on the timetable.')}</p>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">{t('Date')}</p>
          <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label={t('Date')}>
            {dates.map((isoDate) => {
              const selected = isoDate === date;
              return (
                <button
                  key={isoDate}
                  type="button"
                  disabled={submitting}
                  onClick={() => changeDate(isoDate)}
                  aria-pressed={selected}
                  className={`flex min-h-14 min-w-16 shrink-0 flex-col items-center justify-center rounded-lg border-2 px-2 py-1.5 text-center transition ${selected ? 'border-(--ink-black) bg-(--ink-black) text-(--bg-paper)' : 'border-(--ink-black)/25 bg-white text-(--ink-black) hover:border-(--ink-black)'}`}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wide opacity-75">{dateLabel(isoDate)}</span>
                  <span className="text-sm font-bold">{dayFormat.format(new Date(`${isoDate}T00:00:00Z`))}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!bookable.length && <FormFeedback error>{t('No stations are available for online booking right now.')}</FormFeedback>}

        {bookable.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-semibold">{t('Station')}</p>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3" role="group" aria-label={t('Station')}>
              {bookable.map((item) => {
                const selected = item.id === selectedId;
                const booked = snapshot?.[item.id];
                const count = freeCountFor(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => selectStation(item.id)}
                    aria-pressed={selected}
                    className={`rounded-lg border-2 px-3 py-2 text-left transition ${selected ? 'border-(--ink-black) bg-(--acid-lime)' : 'border-(--ink-black)/25 bg-white hover:border-(--ink-black)'}`}
                  >
                    <span className="block text-sm font-bold leading-tight">{t(item.name)}</span>
                    <span className="mt-0.5 block text-xs font-medium text-(--ink-black)/75">{t(stationTypes[item.category])} · {formatRupees(item.hourlyRate)}/{t('hr')}</span>
                    {snapshot !== undefined && (
                      <span className={`mt-1 block text-xs font-semibold ${booked === null ? 'text-(--status-danger-ink)' : count === 0 ? 'text-(--status-danger-ink)' : 'text-(--status-ready-ink)'}`}>
                        {booked === null ? t('Times unavailable') : count === 0 ? t('No free slots') : t(`${count} free slots`, `${count} खाली स्लॉट`)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {bookable.length > 0 && snapshot === undefined && (
          <p role="status" className="flex items-center gap-2 text-sm font-semibold"><Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" /> {t('Checking times…')}</p>
        )}

        {bookable.length > 0 && station && snapshot !== undefined && (
          <div className="space-y-3 rounded-lg border-2 border-(--ink-black) bg-white p-3 sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <div className="min-w-0">
                <p className="text-sm font-bold">{t(station.name)}</p>
                <p className="text-xs font-medium text-(--ink-black)/75">{t(stationTypes[station.category])} · {formatRupees(station.hourlyRate)}/{t('hr')}</p>
              </div>
              <p className="text-xs font-semibold text-(--ink-black)/75">{t('Free times')} · {TIME_SLOTS[0]} – {formatMinutesToTime(CLOSE_MINUTES)}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm border border-(--status-ready-border) bg-(--status-ready-bg)" /> {t('Free')}</span>
              <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm border border-(--status-danger-border)/60 bg-(--status-danger-bg)" /> {t('Booked')}</span>
              <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm border border-(--ink-black) bg-(--acid-lime)" /> {t('Selected')}</span>
              <span className="text-(--ink-black)/70">{t('Times are shown in India time (IST).')}</span>
            </div>

            {selectedBooked === null ? (
              <p className="text-sm font-semibold text-(--status-danger-ink)">{t('Times unavailable')}</p>
            ) : (
              <>
                <p className="text-xs text-(--ink-black)/75">{t('Tap a free time to start. Tap another free time to add continuous slots.')}</p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-1.5" role="group" aria-label={t('Station and time timetable')}>
                  {TIME_SLOTS.map((time, index) => {
                    const minutes = parseTimeToMinutes(time) ?? 0;
                    const isPast = date === today && minutes < now.minutes;
                    const availableSlot = isPast ? undefined : freeByTime.get(time);
                    const isSelected = Boolean(range && index >= rangeStart && index <= rangeEnd);
                    const isBooked = !isPast && !availableSlot;
                    const label = isPast ? t('Past') : availableSlot ? t('Free') : t('Booked');
                    const endTime = formatMinutesToTime(minutes + 30);
                    return (
                      <button
                        key={time}
                        type="button"
                        disabled={submitting || isPast || !availableSlot}
                        onClick={() => clickSlot(index)}
                        aria-pressed={isSelected}
                        aria-label={`${time}, ${label}`}
                        className={`min-h-12 rounded-lg border-2 px-1 py-1 text-center transition ${isSelected ? 'border-(--ink-black) bg-(--acid-lime) text-(--ink-black)' : isPast ? 'cursor-not-allowed border-transparent bg-(--status-muted-bg) text-(--ink-black)/35' : availableSlot ? 'border-(--status-ready-border) bg-(--status-ready-bg) text-(--status-ready-ink) hover:border-(--ink-black)' : 'cursor-not-allowed border-(--status-danger-border)/40 bg-(--status-danger-bg) text-(--status-danger-ink)/80'}`}
                      >
                        <span className="block text-[11px] font-bold leading-tight">{time}</span>
                        <span className="block text-[10px] font-medium leading-tight opacity-75">– {endTime}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {ready && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-(--ink-black) bg-(--acid-lime) px-3 py-2 text-sm font-bold">
                <span>{formatTimeRange(startTime, durationHours)} · {formatDuration(durationHours, lang)}</span>
                <button type="button" disabled={submitting} onClick={() => setRange(null)} className="min-h-8 rounded border-2 border-(--ink-black) bg-white px-2.5 text-xs font-bold hover:bg-(--bg-paper)">{t('Clear')}</button>
              </div>
            )}

            {range && snapshot !== undefined && Array.isArray(selectedBooked) && !rangeValid && (
              <p role="status" className="text-sm font-semibold text-(--status-danger-ink)">{t('That time or duration is no longer available. Choose a different start time or duration.')}</p>
            )}
            {Array.isArray(selectedBooked) && availableSlots.length === 0 && (
              <p role="status" className="text-sm font-semibold">{t('No times are available for this date. Choose another date or station.')}</p>
            )}
          </div>
        )}

        {snapshot && Object.values(snapshot).some((value) => value === null) && (
          <div className="flex flex-wrap items-center gap-2">
            <FormFeedback error>{t('Couldn’t load available times.')}</FormFeedback>
            <FormButton variant="secondary" size="sm" onClick={() => setRefresh((value) => value + 1)}>{t('Retry availability')}</FormButton>
          </div>
        )}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6">
        <div className="min-w-0 space-y-5">
          <section className={`${formPanelClass} space-y-4 p-4 sm:p-5`} aria-labelledby="booking-contact">
            <h2 id="booking-contact" className="text-xl font-bold tracking-tight">{t('Your details')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormInput name="gamerName" label={t('Player name')} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required validate={nameError} error={attempted && nameError(name) ? t('Enter your name.') : undefined} disabled={submitting} />
              <FormInput name="phone" label={t('Mobile number')} type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" value={phone} onChange={(event) => setPhone(normalizePhone(event.target.value))} required validate={(value) => phoneError(normalizePhone(value))} error={attempted && phoneError(phone) ? t('Enter a 10-digit mobile number.') : undefined} disabled={submitting} />
            </div>
            <FormInput label={t('Special request (optional)')} value={notes} onChange={(event) => setNotes(event.target.value)} disabled={submitting} />
          </section>

          <BookingExtras menu={menu} items={items} onQuantityChange={changeQuantity} promo={promo} onPromoChange={setPromo} disabled={submitting} />
        </div>

        <aside aria-labelledby="booking-summary" className={`${formPanelClass} space-y-4 p-4 sm:p-5 lg:sticky lg:top-24`}>
          <h2 id="booking-summary" className="text-xl font-bold tracking-tight">{t('Booking summary')}</h2>
          <dl className="space-y-2 text-sm">
            <SummaryRow label={t('Station')}>{t(station?.name || 'Choose a station')}</SummaryRow>
            <SummaryRow label={t('Date')}>{formatShortDate(date)}</SummaryRow>
            <SummaryRow label={t('Time')}>{ready ? formatTimeRange(startTime, durationHours) : t('Choose a time')}</SummaryRow>
          </dl>
          <dl className="space-y-2 border-t border-(--ink-black)/15 pt-3 text-sm tabular-nums">
            {ready && <SummaryRow label={t(`Station · ${formatDuration(durationHours)}`, `स्टेशन · ${formatDuration(durationHours, 'hi')}`)}>{formatRupees(stationCost)}</SummaryRow>}
            {items.length > 0 && <SummaryRow label={t('Food and drinks')}>{formatRupees(foodCost)}</SummaryRow>}
            {discount > 0 && <SummaryRow label={t('Promo discount')}>{`−${formatRupees(discount)}`}</SummaryRow>}
            <div className="flex items-baseline justify-between gap-3 font-bold"><dt className="text-base">{t('Total at the café')}</dt><dd className="text-xl">{ready ? formatRupees(totalAmount) : '–'}</dd></div>
          </dl>
          {error && <FormFeedback error>{error}</FormFeedback>}
          <CustomSelect
            label={t('Players')}
            value={String(playerCount)}
            onChange={(value) => setPlayerCount(Number(value))}
            options={[1, 2, 3, 4, 5, 6].map((count) => ({ value: String(count), label: count === 1 ? t('1 player') : t(`${count} players`, `${count} खिलाड़ी`) }))}
            disabled={submitting}
          />
          <p className="text-xs text-(--ink-black)/75">{t(`Booking fee ₹49 per player (${formatRupees(49 * playerCount)} for ${playerCount}) is credited to your final bill at the café.`, `बुकिंग शुल्क ₹49 प्रति खिलाड़ी (${playerCount} के लिए ${formatRupees(49 * playerCount)}) कैफ़े पर आपके फ़ाइनल बिल में जमा किया जाता है।`)}</p>
          {!ready && <p className="text-sm text-(--ink-black)/75">{t('Choose a station, start time and duration to confirm.')}</p>}
          <FormButton fullWidth type="submit" disabled={submitting || !ready}>
            {submitting ? <><Loader2 size={17} aria-hidden="true" className="motion-safe:animate-spin" /> {t('Confirming…')}</> : <>{t('Confirm and get pass')} <ArrowRight size={17} aria-hidden="true" /></>}
          </FormButton>
        </aside>
      </div>
    </form>
  );
}

function SummaryRow({ label, children }: { label: string; children: string }) {
  return <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><dt className="text-(--ink-black)/75">{label}</dt><dd className="wrap-anywhere text-right font-semibold">{children}</dd></div>;
}
