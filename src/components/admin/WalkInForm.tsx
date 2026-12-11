'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CLOSE_MINUTES, DURATION_OPTIONS, OPEN_MINUTES, formatMinutesToTime, getCafeClock } from '@/lib/slots';
import type { GamingStation, Reservation } from '@/types';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { ActionButton, AdminInput, Feedback, formatRupees, panelClass, validateRequired } from './admin-ui';
import { errorMessage, jsonRequest, requestJson } from './admin-request';

const validateName = validateRequired('the player’s name');
const validatePhone = (phone: string) => /^\d{10}$/.test(phone) ? null : 'Enter a 10-digit mobile number.';
const normalizePhone = (phone: string) => phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

export function WalkInForm({ stations, blockedStationIds, cafeLoading, cafeError, retryCafe, queueBusy, onCancel, onSaving, onCreated }: {
  stations: GamingStation[];
  blockedStationIds: Set<string>;
  cafeLoading: boolean;
  cafeError: string;
  retryCafe: () => void;
  queueBusy: boolean;
  onCancel: () => void;
  onSaving: (saving: boolean) => void;
  onCreated: (booking: Reservation) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tag, setTag] = useState('');
  const [stationId, setStationId] = useState('');
  const [hours, setHours] = useState('1');
  const [now, setNow] = useState(getCafeClock);
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.getElementById('walk-in-name')?.focus();
    const timer = window.setInterval(() => setNow(getCafeClock()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const options = stations.filter((station) => station.status === 'available' && !blockedStationIds.has(station.id));
  const station = options.find((item) => item.id === stationId) ?? (options.length === 1 ? options[0] : undefined);
  const timeOptions = now.minutes >= OPEN_MINUTES ? DURATION_OPTIONS.filter((value) => now.minutes + value * 60 <= CLOSE_MINUTES) : [];
  const duration = timeOptions.includes(Number(hours)) ? Number(hours) : timeOptions[0];
  const stationError = attempted && !station && options.length > 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setAttempted(true);
    setError('');
    if (saving || queueBusy || validateName(name) || validatePhone(phone) || !station || !duration) return;

    setSaving(true);
    onSaving(true);
    try {
      const { booking } = await requestJson<{ booking: Reservation }>('/api/bookings', 'Couldn’t start the walk-in. Try again.', jsonRequest('POST', {
        walkIn: true, gamerName: name.trim(), phone, gamerTag: tag.trim(), stationId: station.id, durationHours: duration,
      }));
      onCreated(booking);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Couldn’t start the walk-in. Try again.'));
    } finally {
      setSaving(false);
      onSaving(false);
    }
  }

  return (
    <section className={`${panelClass} scroll-mt-20 px-4 py-4 shadow-brutal-xs sm:p-5`} aria-labelledby="walk-in-heading">
      <h2 id="walk-in-heading" className="text-xl font-bold tracking-tight">New walk-in</h2>
      <p className="mt-0.5 text-sm text-(--ink-black)/75">Add the player and choose a station to start their session now.</p>

      <form onSubmit={submit} noValidate className="mt-4 space-y-4" aria-busy={saving}>
        {error && <Feedback error>{error}</Feedback>}
        {!cafeLoading && cafeError && <div className="space-y-2">
          <Feedback error>{cafeError}</Feedback>
          <ActionButton variant="secondary" onClick={retryCafe}>Reload stations</ActionButton>
        </div>}
        {!cafeLoading && !cafeError && options.length === 0 && <Feedback error>No stations are available. Check station availability before starting a walk-in.</Feedback>}
        {!duration && <Feedback error>There isn’t time for a 30-minute session right now. The café is open from {formatMinutesToTime(OPEN_MINUTES)} to {formatMinutesToTime(CLOSE_MINUTES)}.</Feedback>}
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <AdminInput id="walk-in-name" label="Player name" required value={name} onChange={(event) => setName(event.target.value)} validate={validateName} error={attempted ? validateName(name) ?? undefined : undefined} disabled={saving} />
          <AdminInput label="Mobile number" type="tel" inputMode="numeric" prefix="+91" required value={phone} onChange={(event) => setPhone(normalizePhone(event.target.value))} validate={(value) => validatePhone(normalizePhone(value))} error={attempted ? validatePhone(phone) ?? undefined : undefined} disabled={saving} />
          <CustomSelect label="Station" value={station?.id ?? ''} onChange={setStationId} placeholder={cafeLoading ? 'Loading stations…' : 'Choose a station'} options={options.map((item) => ({ value: item.id, label: `${item.name} · ${formatRupees(item.hourlyRate)}/hr` }))} disabled={saving || options.length === 0} error={stationError ? 'Choose a station.' : undefined} />
          <CustomSelect label="Duration" value={duration?.toString() ?? ''} onChange={setHours} placeholder="No times available" options={timeOptions.map((value) => ({ value: value.toString(), label: value === 0.5 ? '30 minutes' : `${value} ${value === 1 ? 'hour' : 'hours'}` }))} disabled={saving || !duration} />
          <AdminInput label="Gamer tag (optional)" value={tag} onChange={(event) => setTag(event.target.value)} disabled={saving} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--ink-black)/15 pt-3">
          <p className="text-sm text-(--ink-black)/75">
            {duration ? <>Starts now · Ends about <strong>{formatMinutesToTime(now.minutes + duration * 60)}</strong>{station && <> · <strong>{formatRupees(station.hourlyRate * duration)}</strong> station cost</>}</> : 'Walk-ins start at the time you submit.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionButton variant="secondary" onClick={onCancel} disabled={saving}>Cancel</ActionButton>
            <ActionButton type="submit" disabled={saving || queueBusy || cafeLoading || !duration || options.length === 0}>{saving ? 'Starting…' : 'Start session'}</ActionButton>
          </div>
        </div>
      </form>
    </section>
  );
}
