'use client';

import React, { useState, useEffect } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { BookingAddon } from '@/types';
import { Plus, Minus, ArrowRight, ArrowLeft } from 'lucide-react';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { SlotPicker, type BookedRange } from '@/components/ui/SlotPicker';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthGate } from '@/components/ui/AuthGate';
import { TIME_SLOTS, getCafeClock } from '@/lib/slots';

export default function BookingModal() {
  const { isBookingModalOpen } = useGamingCafe();
  return isBookingModalOpen ? <BookingForm /> : null;
}

function BookingForm() {
  const {
    stations,
    foodMenu,
    setIsBookingModalOpen,
    selectedStationForBooking,
    createBooking,
  } = useGamingCafe();

  const [stationId, setStationId] = useState<string>('');
  const [date, setDate] = useState(() => getCafeClock().date);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[3] || TIME_SLOTS[0]);
  const [durationHours, setDurationHours] = useState<number>(2);
  const [foodQuantities, setFoodQuantities] = useState<Record<string, number>>({});
  const [gamerName, setGamerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [availability, setAvailability] = useState<{ key: string; slots: BookedRange[] } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [discountCode, setDiscountCode] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  const bookableStations = stations.filter((station) => station.status !== 'maintenance');
  const currentStation = bookableStations.find((station) => station.id === (stationId || selectedStationForBooking?.id)) ?? bookableStations[0];
  const selectedId = currentStation?.id;
  const availabilityKey = `${selectedId}:${date}`;

  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    fetch(`/api/bookings?stationId=${encodeURIComponent(selectedId)}&date=${encodeURIComponent(date)}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!controller.signal.aborted && Array.isArray(data?.slots)) setAvailability({ key: availabilityKey, slots: data.slots });
      })
      .catch(() => { /* The server still checks availability when the form is submitted. */ });
    return () => controller.abort();
  }, [selectedId, date, availabilityKey]);

  const handleFoodQty = (id: string, delta: number) => {
    setFoodQuantities((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleApplyPromo = () => {
    const code = discountCode.trim().toUpperCase();
    if (code === 'FIRSTBLOOD' || code === 'ACID100') {
      setAppliedPromo(code);
      setFormError(null);
    } else {
      setFormError('Invalid code. Use "FIRSTBLOOD" for 20% off or "ACID100" for ₹100 off.');
    }
  };

  const stationCost = (currentStation?.hourlyRate ?? 0) * durationHours;
  const foodCost = foodMenu.reduce((sum, item) => {
    const qty = foodQuantities[item.id] || 0;
    return sum + item.price * qty;
  }, 0);
  const subtotal = stationCost + foodCost;

  let discount = 0;
  if (appliedPromo === 'FIRSTBLOOD') {
    discount = Math.round(subtotal * 0.2);
  } else if (appliedPromo === 'ACID100') {
    discount = 100;
  }
  const totalAmount = Math.max(0, subtotal - discount);

  const handleSubmit = async (e: React.FormEvent, email: string) => {
    e.preventDefault();
    if (submitting || !currentStation) return;
    if (!gamerName.trim() || !/^\d{10}$/.test(phone)) {
      setFormError('Enter your name and a 10-digit mobile number.');
      return;
    }
    setFormError(null);

    const selectedAddons: BookingAddon[] = foodMenu
      .filter((item) => (foodQuantities[item.id] || 0) > 0)
      .map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: foodQuantities[item.id],
      }));

    setSubmitting(true);
    try {
      await createBooking({
        gamerName: gamerName.trim(), phone, email, stationId: currentStation.id, date, timeSlot, durationHours,
        foodItems: selectedAddons, discountCode: appliedPromo || undefined, specialRequests: specialRequests || undefined,
      });
      setIsBookingModalOpen(false);
    } catch (error) {
      setFormError(error instanceof Error && error.message !== 'Failed to fetch' ? error.message : 'Couldn’t confirm your booking. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F4E8] overflow-y-auto">
      <div className="sticky top-0 z-10 bg-[#F8F4E8] border-b-2 border-[#09090B]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={() => setIsBookingModalOpen(false)} disabled={submitting}>
            <ArrowLeft className="w-4 h-4" />
            <span>BACK</span>
          </Button>
          <span className="font-mono-code text-xs font-bold uppercase text-[#09090B]/70">
            ONLINE RESERVATION
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <AuthGate>
          {(user) => (
            <>
        {/* Header */}
        <div className="mb-6">
          <div className="inline-block px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            ONLINE RESERVATION
          </div>
          <h2 className="font-dela text-2xl sm:text-3xl uppercase tracking-tighter text-[#09090B]">
            BOOK A GAMING SLOT
          </h2>
          <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold">
            Pick your station, date, and timing. Pay at the cafe counter when you arrive.
          </p>
        </div>

        <form onSubmit={(event) => void handleSubmit(event, user.email)} className="space-y-5" aria-busy={submitting}>
          {/* 1. Station Select */}
          <div>
            <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-2">
              1. PICK A GAMING STATION
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bookableStations.map((st) => (
                <div
                  key={st.id}
                  onClick={() => setStationId(st.id)}
                  className={`border-2 border-[#09090B] rounded-[10px] p-2.5 cursor-pointer transition-all min-h-[44px] ${
                    selectedId === st.id
                      ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs'
                      : 'bg-[#FFFFFF] text-[#09090B] hover:bg-[#D2E823]/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-dela text-xs uppercase truncate max-w-[170px]">
                      {st.name}
                    </span>
                    <span className="font-mono-code text-xs font-bold">
                      ₹{st.hourlyRate}/hr
                    </span>
                  </div>
                  <div className="font-mono-code text-[11px] opacity-80 truncate">
                    {st.specs.gpu}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Date & Time Window */}
          <div className="space-y-3">
            <div>
              <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                2. SELECT DATE
              </label>
              <CustomDatePicker value={date} onChange={setDate} min={getCafeClock().date} />
            </div>

            <SlotPicker
              startTime={timeSlot}
              onStartTimeChange={setTimeSlot}
              durationHours={durationHours}
              onDurationChange={setDurationHours}
              bookedRanges={availability?.key === availabilityKey ? availability.slots : []}
            />
          </div>

          {/* 3. Duration */}
          <div>
            <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
              4. HOW MANY HOURS?
            </label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 5, 8].map((h) => (
                <Button
                  key={h}
                  variant={durationHours === h ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setDurationHours(h)}
                  className="flex-1 min-w-[55px]"
                >
                  {h === 8 ? '8H (NIGHT)' : `${h}H`}
                </Button>
              ))}
            </div>
          </div>

          {/* 4. Food Add-ons */}
          <div>
            <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
              5. PRE-ORDER FOOD OR DRINKS (OPTIONAL)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
              {foodMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2 flex items-center justify-between shadow-brutal-xs"
                >
                  <div className="truncate mr-2">
                    <div className="font-dela text-[11px] text-[#09090B] truncate">
                      {item.name}
                    </div>
                    <div className="font-mono-code text-[10px] text-[#09090B]/70 font-bold">
                      ₹{item.price}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleFoodQty(item.id, -1)}
                      className="!p-0 !w-7 !h-7 !min-h-0"
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="font-mono-code text-xs font-bold w-4 text-center">
                      {foodQuantities[item.id] || 0}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleFoodQty(item.id, 1)}
                      className="!p-0 !w-7 !h-7 !min-h-0"
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Gamer Info */}
          <div>
            <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
              6. YOUR DETAILS
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Input
                type="text"
                required
                placeholder="YOUR NAME"
                value={gamerName}
                onChange={(e) => setGamerName(e.target.value)}
              />
              <Input
                prefix="+91"
                type="tel"
                required
                inputMode="numeric"
                maxLength={10}
                placeholder="PHONE / WHATSAPP"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                validate={(v) =>
                  v && !/^\d{10}$/.test(v) ? 'Enter a valid 10-digit mobile number.' : null
                }
              />
            </div>
            <div className="mt-2">
              <Input
                type="text"
                placeholder="SPECIAL REQUEST (OPTIONAL)"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
              />
            </div>
          </div>

          {/* Promo Code Box */}
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="PROMO CODE (TRY FIRSTBLOOD)"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="uppercase"
            />
            <Button variant="acid" onClick={handleApplyPromo}>
              APPLY
            </Button>
          </div>

          {/* Price Summary Breakdown */}
          <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-3.5 font-mono-code text-xs space-y-1 shadow-brutal">
            <div className="flex justify-between">
              <span>{currentStation?.name}: ₹{currentStation?.hourlyRate} × {durationHours}h</span>
              <span className="font-bold">₹{stationCost}</span>
            </div>
            {foodCost > 0 && (
              <div className="flex justify-between">
                <span>Food &amp; Drinks</span>
                <span className="font-bold">₹{foodCost}</span>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-[#10B981] font-bold">
                <span>Promo Discount ({appliedPromo})</span>
                <span>-₹{discount}</span>
              </div>
            )}
            <div className="pt-2 border-t-2 border-[#09090B] flex justify-between items-center text-sm font-dela text-[#09090B]">
              <span>TOTAL DUE AT DESK</span>
              <span className="text-xl text-[#09090B]">₹{totalAmount}</span>
            </div>
          </div>

          {formError && (
            <div role="alert" className="p-3 bg-[#FF5757]/15 border-2 border-[#09090B] text-xs font-bold text-[#09090B]">
              {formError}
            </div>
          )}

          {/* Submit Action */}
          {!currentStation && <p className="text-sm font-semibold">No stations are available for online booking.</p>}
          <Button type="submit" variant="acid" size="lg" fullWidth disabled={submitting || !currentStation}>
            <span>{submitting ? 'Confirming booking…' : 'Confirm and get pass'}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
            </>
          )}
        </AuthGate>
      </div>
    </div>
  );
}
