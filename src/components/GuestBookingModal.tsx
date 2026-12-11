'use client';

import { useEffect, useState } from 'react';
import { X, ArrowRight, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { SlotPicker, BookedRange } from '@/components/ui/SlotPicker';
import { AuthGate } from '@/components/ui/AuthGate';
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
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-[10px] border-2 border-[#09090B] bg-white font-dela text-xs uppercase text-[#09090B] shadow-brutal-xs hover:bg-[#D2E823] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>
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
            <button onClick={onClose} className="mt-5 w-full btn-brutal-acid py-3 text-sm rounded-[10px] shadow-brutal min-h-[48px]">
              Done
            </button>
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
              <div>
                <label className="font-dela text-xs uppercase text-[#09090B] block mb-1.5">
                  Mobile number
                </label>
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  placeholder="9876 543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
                />
              </div>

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

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-brutal-acid py-3.5 text-sm rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /><span>Reserving...</span></>
                ) : (
                  <><span>Confirm reservation</span><ArrowRight className="w-4 h-4" /></>
                )}
              </button>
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
