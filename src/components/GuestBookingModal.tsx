'use client';

import { useEffect, useState } from 'react';
import { X, ArrowRight, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { SlotPicker, BookedRange } from '@/components/ui/SlotPicker';
import { AuthGate } from '@/components/ui/AuthGate';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TIME_SLOTS } from '@/lib/slots';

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

export default function GuestBookingModal({ open, onClose, initialStation }: Props) {
  const { stations } = useGamingCafe();
  const [phone, setPhone] = useState('');
  const [stationId, setStationId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [durationHours, setDurationHours] = useState(2);
  const [loading, setLoading] = useState(false);
  const [bookedRanges, setBookedRanges] = useState<BookedRange[]>([]);
  const [error, setError] = useState('');
  const [result, setResult] = useState<BookingResult>(null);

  useEffect(() => {
    if (open) {
      const preset = initialStation?.id;
      setStationId(preset || (stations.length > 0 ? stations[0].id : ''));
      const today = new Date().toISOString().split('T')[0];
      setDate(today);
      setError('');
      setResult(null);
    }
  }, [open, stations, initialStation]);

  useEffect(() => {
    if (!open || !stationId || !date) return;
    let cancelled = false;
    fetch(`/api/bookings?stationId=${encodeURIComponent(stationId)}&date=${encodeURIComponent(date)}`)
      .then((res) => (res.ok ? res.json() : { slots: [] }))
      .then((data) => {
        if (!cancelled && Array.isArray(data.slots)) {
          setBookedRanges(data.slots);
        }
      })
      .catch(() => {
        if (!cancelled) setBookedRanges([]);
      });
    return () => {
      cancelled = true;
    };
  }, [open, stationId, date]);

  if (!open) return null;

  const currentStation = stations.find((s) => s.id === stationId) || stations[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          stationId,
          stationName: currentStation?.name,
          date,
          timeSlot,
          durationHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Booking failed. Please try again.');
        return;
      }
      setResult(data.booking);
    } catch (err) {
      setError('Network error. Please try again.');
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
            <span>BACK</span>
          </Button>
          <span className="font-mono-code text-xs font-bold uppercase text-[#09090B]/70">
            QUICK BOOKING
          </span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <AuthGate>
          {(user) => (
            <>

        {result ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto mb-4" />
            <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tighter text-[#09090B] mb-2">
              Slot reserved
            </h2>
            <p className="font-space text-sm text-[#09090B]/70 font-bold mb-4">
              Your reservation is confirmed at the counter.
            </p>
            <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-4 font-mono-code text-xs text-left space-y-2 shadow-brutal-xs">
              <div className="flex justify-between"><span className="text-[#09090B]/60">Station</span><span className="font-bold">{result.stationName}</span></div>
              <div className="flex justify-between"><span className="text-[#09090B]/60">Date</span><span className="font-bold">{result.date}</span></div>
              <div className="flex justify-between"><span className="text-[#09090B]/60">Slot</span><span className="font-bold">{result.timeSlot}</span></div>
              <div className="flex justify-between"><span className="text-[#09090B]/60">Pass PIN</span><span className="font-bold text-[#D2E823] bg-[#09090B] px-2 py-0.5 rounded">{result.passPin}</span></div>
            </div>
            <Button variant="acid" size="lg" fullWidth onClick={onClose} className="mt-5">
              Done
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-5 pr-12">
              <div className="inline-block px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
                BOOK A SLOT
              </div>
              <h2 className="font-dela text-xl sm:text-3xl uppercase tracking-tighter text-[#09090B]">
                VERIFY YOUR PHONE
              </h2>
              <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold">
                We use your mobile to hold the slot and stop double-booking. No account needed.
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
                label="Mobile number"
                prefix="+91"
                type="tel"
                required
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                validate={(v) =>
                  v && !/^\d{10}$/.test(v) ? 'Enter a valid 10-digit mobile number.' : null
                }
              />

              <div>
                <label className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">
                  Station
                </label>
                <CustomSelect
                  value={stationId}
                  onChange={setStationId}
                  options={stations.map((st) => ({
                    value: st.id,
                    label: `${st.name} : ₹${st.hourlyRate}/hr`,
                  }))}
                  searchable
                />
              </div>

              <div>
                <label className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">Date</label>
                <CustomDatePicker value={date} onChange={setDate} />
              </div>

              <SlotPicker
                startTime={timeSlot}
                onStartTimeChange={setTimeSlot}
                durationHours={durationHours}
                onDurationChange={setDurationHours}
                bookedRanges={bookedRanges}
              />

              <Button type="submit" variant="acid" size="lg" fullWidth disabled={loading}>
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /><span>Reserving...</span></>
                ) : (
                  <><span>Confirm reservation</span><ArrowRight className="w-4 h-4" /></>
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
