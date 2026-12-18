'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import type { Booking, BookingAddon, StationCategory } from '@/types';
import type { AuthUser } from '@/components/ui/AuthGate';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { FormButton, FormFeedback, FormInput, formPanelClass } from '@/components/ui/FormControls';
import { SlotPicker } from '@/components/ui/SlotPicker';
import { calculateBookingAmounts, type PromoCode } from '@/lib/booking-pricing';
import { formatRupees, formatShortDate } from '@/lib/format';
import { formatDuration, formatTimeRange, getAvailableSlots, getCafeClock, parseTimeToMinutes, type BookedRange } from '@/lib/slots';
import { BookingExtras } from './BookingExtras';
import { useT } from '@/context/LangContext';

const stationTypes: Record<StationCategory, string> = {
  'god-pc': 'Gaming PC', 'pro-pc': 'Gaming PC', ps5: 'PS5 console', 'sim-racing': 'Racing simulator', vr: 'VR booth', 'vip-lounge': 'Private room',
};
const nameError = (value: string) => value.trim() ? null : 'Enter your name.';
const phoneError = (value: string) => /^\d{10}$/.test(value) ? null : 'Enter a 10-digit mobile number.';
const normalizePhone = (value: string) => value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

type Availability = { key: string; slots: BookedRange[] | null };

export function BookingForm({ user, onSaving, onBooked }: {
  user: AuthUser;
  onSaving?: (saving: boolean) => void;
  onBooked: (booking: Booking) => void;
}) {
  const t = useT();
  const { stations, foodMenu, selectedStationForBooking, createBooking } = useGamingCafe();
  const [stationId, setStationId] = useState('');
  const [date, setDate] = useState(() => getCafeClock().date);
  const [startTime, setStartTime] = useState('');
  const [durationHours, setDurationHours] = useState(1);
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
  const preferred = stationId || selectedStationForBooking?.id;
  const station = bookable.find((item) => item.id === preferred) ?? (!preferred && bookable.length === 1 ? bookable[0] : undefined);
  const selectedId = station?.id ?? '';
  const key = `${selectedId}:${date}:${refresh}`;
  const snapshot = availability?.key === key ? availability.slots : undefined;
  const now = getCafeClock();
  const availableSlots = snapshot && date >= now.date ? getAvailableSlots(snapshot, date === now.date ? now.minutes : undefined) : [];
  const slot = availableSlots.find((item) => item.time === startTime);
  const ready = Boolean(slot && durationHours <= slot.maxDurationHours);
  const menu = foodMenu.filter((item) => !item.isSoldOut);
  const items: BookingAddon[] = menu.filter((item) => quantities[item.id] > 0).map(({ id, name, price }) => ({ id, name, price, quantity: quantities[id] }));
  const stationCost = ready && station ? station.hourlyRate * durationHours : 0;
  const foodCost = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { discount, totalAmount } = calculateBookingAmounts(stationCost, foodCost, ready ? promo : null);

  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ stationId: selectedId, date });
    fetch(`/api/bookings?${query}`, { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setAvailability({ key, slots: Array.isArray(data?.slots) ? data.slots : null });
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailability({ key, slots: null });
      });
    return () => controller.abort();
  }, [date, key, selectedId]);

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
      setStartTime('');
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
    <form onSubmit={submit} noValidate aria-label={t('Book a gaming slot')} aria-busy={submitting} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6">
      <div className="min-w-0 space-y-5">
        <section className={`${formPanelClass} space-y-4 p-4 sm:p-5`} aria-labelledby="session-details">
          <div>
            <h2 id="session-details" className="text-xl font-bold tracking-tight">{t('Session details')}</h2>
            <p className="mt-0.5 text-sm text-(--ink-black)/75">{t('Choose a station and see the times available for your date.')}</p>
          </div>
          <CustomSelect
            label={t('Station')}
            value={selectedId}
            onChange={(value) => { if (value !== selectedId) { setStationId(value); setStartTime(''); setError(''); } }}
            searchable
            searchPlaceholder={t('Search stations')}
            placeholder={bookable.length ? t('Choose a station') : t('No stations available')}
            options={bookable.map((item) => ({
              value: item.id,
              label: t(`${item.name} · ${formatRupees(item.hourlyRate)}/hr`, `${t(item.name)} · ${formatRupees(item.hourlyRate)}/घंटा`),
              description: item.specs.gpu || t(stationTypes[item.category]),
              keywords: `${stationTypes[item.category]} ${item.specs.cpu} ${item.specs.display}`,
            }))}
            disabled={submitting || bookable.length === 0}
          />
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <CustomDatePicker label={t('Date')} value={date} onChange={(value) => { if (value !== date) { setDate(value); setStartTime(''); setError(''); } }} min={now.date} disabled={submitting} />
            <SlotPicker slots={availableSlots} startTime={startTime} onStartTimeChange={(time) => { setStartTime(time); setError(''); }} durationHours={durationHours} onDurationChange={setDurationHours} disabled={submitting} startPlaceholder={!station ? t('Pick a station first') : snapshot === undefined ? t('Checking times…') : snapshot === null ? t('Times unavailable') : availableSlots.length ? t('Choose a time') : t('No times available')} />
          </div>
          {!bookable.length && <FormFeedback error>{t('No stations are available for online booking right now.')}</FormFeedback>}
          {station && snapshot === null && (
            <div className="flex flex-wrap items-center gap-2">
              <FormFeedback error>{t('Couldn’t load available times.')}</FormFeedback>
              <FormButton variant="secondary" size="sm" onClick={() => setRefresh((value) => value + 1)}>{t('Retry availability')}</FormButton>
            </div>
          )}
          {station && Array.isArray(snapshot) && availableSlots.length === 0 && <p role="status" className="text-sm font-semibold">{t('No times are available for this date. Choose another date or station.')}</p>}
          {startTime && Array.isArray(snapshot) && availableSlots.length > 0 && !ready && <p role="status" className="text-sm font-semibold">{t('That time or duration is no longer available. Choose a different start time or duration.')}</p>}
          <p className="text-xs text-(--ink-black)/75">{t('Times are shown in India time (IST).')}</p>
        </section>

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
    </form>
  );
}

function SummaryRow({ label, children }: { label: string; children: string }) {
  return <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><dt className="text-(--ink-black)/75">{label}</dt><dd className="wrap-anywhere text-right font-semibold">{children}</dd></div>;
}
