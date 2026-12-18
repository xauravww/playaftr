'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { SlotPicker } from '@/components/ui/SlotPicker';
import { AuthGate } from '@/components/ui/AuthGate';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { getAvailableSlots, getCafeClock, type BookedRange } from '@/lib/slots';
import { useT } from '@/context/LangContext';

type Props = {
  open: boolean;
  onClose: () => void;
  initialStation?: { id: string; name: string } | null;
};

type BookingResult = {
  id: string;
  phone: string;
  stationId: string;
  stationName: string;
  date: string;
  timeSlot: string;
  durationHours: number;
  status: string;
  passPin: string;
} | null;

export default function GuestBookingModal({ open, ...props }: Props) {
  return open ? <GuestBookingForm {...props} /> : null;
}

function GuestBookingForm({ onClose, initialStation }: Omit<Props, 'open'>) {
  const t = useT();
  const { stations } = useGamingCafe();
  const [phone, setPhone] = useState('');
  const [stationId, setStationId] = useState(initialStation?.id ?? '');
  const [date, setDate] = useState(() => getCafeClock().date);
  const [timeSlot, setTimeSlot] = useState('');
  const [durationHours, setDurationHours] = useState(2);
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState<{ key: string; slots: BookedRange[] | null } | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState<BookingResult>(null);

  const bookable = stations.filter((station) => station.status !== 'maintenance');
  const currentStation = bookable.find((station) => station.id === stationId) ?? bookable[0];
  const selectedId = currentStation?.id;
  const key = `${selectedId}:${date}`;
  const snapshot = availability?.key === key ? availability.slots : undefined;
  const now = getCafeClock();
  const slots = snapshot ? getAvailableSlots(snapshot, date === now.date ? now.minutes : undefined) : [];
  const selected = slots.find((slot) => slot.time === timeSlot);
  const canBook = Boolean(selected && durationHours <= selected.maxDurationHours);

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
  }, [selectedId, date, key]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !currentStation || !canBook) return;
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          stationId: currentStation.id,
          stationName: currentStation.name,
          date,
          timeSlot,
          durationHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t(data.error || 'Booking failed. Please try again.'));
        return;
      }
      setResult(data.booking);
    } catch {
      setError(t('Network error. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F4E8] overflow-y-auto">
      <div className="sticky top-0 z-10 bg-[#F8F4E8] border-b-2 border-[#09090B]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={onClose}>
            <ArrowLeft className="w-4 h-4" />
            <span>{t('BACK')}</span>
          </Button>
          <span className="font-mono-code text-xs font-bold uppercase text-[#09090B]/70">
            {t('QUICK BOOKING')}
          </span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <AuthGate>
          {() => (
            <>

        {result ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto mb-4" />
            <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tighter text-[#09090B] mb-2">
              {t('Slot reserved')}
            </h2>
            <p className="font-space text-sm text-[#09090B]/70 font-bold mb-4">
              {t('Your reservation is confirmed at the counter.')}
            </p>
            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 font-mono-code text-xs text-left space-y-2 shadow-brutal-xs">
              <div className="flex justify-between"><span className="text-[#09090B]/60">{t('Station')}</span><span className="font-bold">{t(result.stationName)}</span></div>
              <div className="flex justify-between"><span className="text-[#09090B]/60">{t('Date')}</span><span className="font-bold">{result.date}</span></div>
              <div className="flex justify-between"><span className="text-[#09090B]/60">{t('Slot')}</span><span className="font-bold">{result.timeSlot}</span></div>
              <div className="flex justify-between"><span className="text-[#09090B]/60">{t('Pass PIN')}</span><span className="font-bold text-[#D2E823] bg-[#09090B] px-2 py-0.5 rounded">{result.passPin}</span></div>
            </div>
            <Button variant="acid" size="lg" fullWidth onClick={onClose} className="mt-5">
              {t('Done')}
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-5 pr-12">
              <div className="inline-block px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
                {t('BOOK A SLOT')}
              </div>
              <h2 className="font-dela text-xl sm:text-3xl uppercase tracking-tighter text-[#09090B]">
                {t('VERIFY YOUR PHONE')}
              </h2>
              <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold">
                {t('Choose a station and time, then enter your mobile number to hold the slot.')}
              </p>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 bg-[#EF4444]/10 border-2 border-[#EF4444] rounded-[8px] p-3 text-xs font-bold text-[#EF4444]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label={t('Mobile number')}
                prefix="+91"
                type="tel"
                required
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                validate={(v) =>
                  v && !/^\d{10}$/.test(v) ? t('Enter a valid 10-digit mobile number.') : null
                }
              />

              <CustomSelect label={t('Station')} value={selectedId ?? ''} onChange={(value) => { setStationId(value); setTimeSlot(''); }} options={bookable.map((station) => ({ value: station.id, label: t(`${station.name} · ₹${station.hourlyRate}/hr`, `${t(station.name)} · ₹${station.hourlyRate}/घंटा`) }))} searchable searchPlaceholder={t('Search stations')} disabled={loading || !bookable.length} />
              <CustomDatePicker label={t('Date')} value={date} onChange={(value) => { setDate(value); setTimeSlot(''); }} min={now.date} disabled={loading} />

              <SlotPicker
                slots={slots}
                startTime={timeSlot}
                onStartTimeChange={setTimeSlot}
                durationHours={durationHours}
                onDurationChange={setDurationHours}
                disabled={loading}
                startPlaceholder={!currentStation ? t('No stations available') : snapshot === undefined ? t('Checking times…') : snapshot === null ? t('Times unavailable') : slots.length ? t('Choose a time') : t('No times available')}
              />

              {snapshot === null && <p role="alert" className="text-sm">{t('Couldn’t load available times. Choose another date or station to try again.')}</p>}
              <Button type="submit" variant="acid" size="lg" fullWidth disabled={loading || !canBook}>
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /><span>{t('Reserving...')}</span></>
                ) : (
                  <><span>{t('Confirm reservation')}</span><ArrowRight className="w-4 h-4" /></>
                )}
              </Button>
            </form>
          </>
        )}
            </>
          )}
        </AuthGate>
      </div>
    </div>
  );
}
