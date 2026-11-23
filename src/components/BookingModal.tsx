'use client';

import React, { useState, useEffect } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { GamingStation, BookingAddon } from '@/types';
import { X, Gamepad2, Calendar, Clock, Utensils, Zap, Plus, Minus, Check, ArrowRight } from 'lucide-react';

const timeSlots = [
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 05:00 PM',
  '05:00 PM - 08:00 PM',
  '08:00 PM - 10:00 PM',
  '10:00 PM - 06:00 AM (NIGHT OWL)',
];

export default function BookingModal() {
  const {
    stations,
    foodMenu,
    isBookingModalOpen,
    setIsBookingModalOpen,
    selectedStationForBooking,
    setSelectedStationForBooking,
    createBooking,
  } = useGamingCafe();

  const [stationId, setStationId] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [timeSlot, setTimeSlot] = useState<string>(timeSlots[1]);
  const [durationHours, setDurationHours] = useState<number>(2);
  const [foodQuantities, setFoodQuantities] = useState<Record<string, number>>({});
  const [gamerTag, setGamerTag] = useState<string>('');
  const [gamerName, setGamerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [discountCode, setDiscountCode] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  // Initialize selected station and today's date
  useEffect(() => {
    if (selectedStationForBooking) {
      setStationId(selectedStationForBooking.id);
    } else if (stations.length > 0 && !stationId) {
      setStationId(stations[0].id);
    }

    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, [selectedStationForBooking, stations]);

  if (!isBookingModalOpen) return null;

  const currentStation = stations.find((s) => s.id === stationId) || stations[0];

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
    } else {
      alert('Invalid Promo Code. Try "FIRSTBLOOD" for 20% off!');
    }
  };

  // Calculations
  const stationCost = (currentStation?.hourlyRate || 150) * durationHours;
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gamerTag || !gamerName || !phone) {
      alert('Please fill in Gamer Tag, Name, and Phone number.');
      return;
    }

    const selectedAddons: BookingAddon[] = foodMenu
      .filter((item) => (foodQuantities[item.id] || 0) > 0)
      .map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: foodQuantities[item.id],
      }));

    createBooking({
      gamerName,
      gamerTag,
      phone,
      email: email || `${gamerTag.toLowerCase()}@playaftr.gg`,
      stationId: currentStation.id,
      date,
      timeSlot,
      durationHours,
      foodItems: selectedAddons,
      discountCode: appliedPromo || undefined,
      specialRequests: specialRequests || undefined,
    });

    setIsBookingModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09090B]/80 backdrop-blur-md overflow-y-auto">
      <div
        className="relative w-full max-w-3xl bg-[#F8F4E8] border-2 border-[#09090B] rounded-[24px] p-6 sm:p-8 my-8 transition-all max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: '12px 12px 0px 0px #09090B' }}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsBookingModalOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-lg border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 text-[#09090B]" />
        </button>

        {/* Modal Title */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            <Zap className="w-3.5 h-3.5 fill-[#09090B]" />
            <span>INSTANT SLOT LOCKER</span>
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            RESERVE YOUR BATTLE RIG
          </h2>
          <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold">
            Select your hardware, slot timing, and snacks. Zero wait time guaranteed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Select Station */}
          <div>
            <label className="font-dela text-sm uppercase text-[#09090B] block mb-2">
              1. SELECT HARDWARE RIG
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stations.map((st) => (
                <div
                  key={st.id}
                  onClick={() => setStationId(st.id)}
                  className={`border-2 border-[#09090B] rounded-[12px] p-3 cursor-pointer transition-all ${
                    stationId === st.id
                      ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs translate-x-[1px] translate-y-[1px]'
                      : 'bg-[#FFFFFF] text-[#09090B] hover:bg-[#D2E823]/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-dela text-xs uppercase truncate max-w-[180px]">
                      {st.name}
                    </span>
                    <span className="font-mono-code text-xs font-bold">
                      ₹{st.hourlyRate}/h
                    </span>
                  </div>
                  <div className="font-mono-code text-[11px] opacity-80 truncate">
                    {st.specs.gpu} • {st.specs.display}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-dela text-sm uppercase text-[#09090B] block mb-2">
                2. SELECT DATE
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="font-dela text-sm uppercase text-[#09090B] block mb-2">
                3. TIME WINDOW
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 3: Duration Selection */}
          <div>
            <label className="font-dela text-sm uppercase text-[#09090B] block mb-2">
              4. DURATION (HOURS)
            </label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 5, 8].map((h) => (
                <button
                  type="button"
                  key={h}
                  onClick={() => setDurationHours(h)}
                  className={`flex-1 min-w-[60px] py-2.5 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase shadow-brutal-xs transition-all cursor-pointer ${
                    durationHours === h
                      ? 'bg-[#09090B] text-[#D2E823] translate-x-[1px] translate-y-[1px]'
                      : 'bg-[#FFFFFF] text-[#09090B] hover:bg-[#D2E823]'
                  }`}
                >
                  {h === 8 ? '8H (ALL-NIGHT)' : `${h} HOUR${h > 1 ? 'S' : ''}`}
                </button>
              ))}
            </div>
          </div>

          {/* Step 4: Food & Energy Add-ons */}
          <div>
            <label className="font-dela text-sm uppercase text-[#09090B] block mb-2">
              5. PRE-ORDER GAMING FUEL &amp; MUNCHIES (OPTIONAL)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
              {foodMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-2.5 flex items-center justify-between shadow-brutal-xs"
                >
                  <div className="truncate mr-2">
                    <div className="font-dela text-xs text-[#09090B] truncate">
                      {item.name}
                    </div>
                    <div className="font-mono-code text-[11px] text-[#09090B]/70 font-bold">
                      ₹{item.price}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleFoodQty(item.id, -1)}
                      className="w-6 h-6 rounded bg-[#F8F4E8] border border-[#09090B] flex items-center justify-center font-bold text-xs hover:bg-[#D2E823]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono-code text-xs font-bold w-4 text-center">
                      {foodQuantities[item.id] || 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFoodQty(item.id, 1)}
                      className="w-6 h-6 rounded bg-[#F8F4E8] border border-[#09090B] flex items-center justify-center font-bold text-xs hover:bg-[#D2E823]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 5: Gamer Details */}
          <div>
            <label className="font-dela text-sm uppercase text-[#09090B] block mb-2">
              6. GAMER IDENTITY &amp; CONTACT
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <input
                  type="text"
                  required
                  placeholder="GAMER TAG (e.g. VENOM_9)"
                  value={gamerTag}
                  onChange={(e) => setGamerTag(e.target.value)}
                  className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs uppercase focus:outline-none"
                />
              </div>
              <div>
                <input
                  type="text"
                  required
                  placeholder="FULL NAME"
                  value={gamerName}
                  onChange={(e) => setGamerName(e.target.value)}
                  className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
                />
              </div>
              <div>
                <input
                  type="tel"
                  required
                  placeholder="PHONE / WHATSAPP"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-3 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-2.5">
              <input
                type="text"
                placeholder="SPECIAL REQUESTS (e.g., Specific mouse DPI, Low seat height)"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-2.5 font-mono-code text-xs text-[#09090B] shadow-brutal-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Promo Code Box */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="HAVE A PROMO CODE? (TRY FIRSTBLOOD)"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="flex-1 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] px-3 py-2 font-mono-code text-xs uppercase font-bold text-[#09090B] shadow-brutal-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={handleApplyPromo}
              className="px-4 py-2 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[10px] font-dela text-xs uppercase shadow-brutal-xs hover:bg-[#09090B] hover:text-[#D2E823] transition-colors"
            >
              APPLY
            </button>
          </div>

          {/* Price Summary Breakdown */}
          <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 font-mono-code text-xs space-y-1.5 shadow-brutal">
            <div className="flex justify-between">
              <span>Rig ({currentStation?.name}): ₹{currentStation?.hourlyRate} × {durationHours}h</span>
              <span className="font-bold">₹{stationCost}</span>
            </div>
            {foodCost > 0 && (
              <div className="flex justify-between">
                <span>Pre-ordered Food &amp; Fuel</span>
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
              <span>TOTAL DUE AT CAFE</span>
              <span className="text-xl text-[#09090B]">₹{totalAmount}</span>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full btn-brutal-acid py-4 text-sm rounded-[12px] shadow-brutal flex items-center justify-center gap-2"
          >
            <span>CONFIRM RESERVATION &amp; GET PASS</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
