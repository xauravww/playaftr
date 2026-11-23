'use client';

import React, { useState, useEffect } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { BookingAddon } from '@/types';
import { X, Plus, Minus, ArrowRight } from 'lucide-react';

const timeSlots = [
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 05:00 PM',
  '05:00 PM - 08:00 PM',
  '08:00 PM - 10:00 PM',
  '10:00 PM - 06:00 AM (NIGHT PASS)',
];

export default function BookingModal() {
  const {
    stations,
    foodMenu,
    isBookingModalOpen,
    setIsBookingModalOpen,
    selectedStationForBooking,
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
      alert('Invalid code. Use "FIRSTBLOOD" for 20% off or "ACID100" for ₹100 off.');
    }
  };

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#09090B]/80 backdrop-blur-md overflow-y-auto">
      <div
        className="relative w-full max-w-2xl bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] sm:rounded-[24px] p-4 sm:p-7 my-6 transition-all max-h-[92vh] overflow-y-auto"
        style={{ boxShadow: '8px 8px 0px 0px #09090B' }}
      >
        {/* Close Button with min-h-[44px] */}
        <button
          onClick={() => setIsBookingModalOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-lg border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-[#09090B]" />
        </button>

        {/* Modal Header */}
        <div className="mb-5 pr-12">
          <div className="inline-block px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            ONLINE RESERVATION
          </div>
          <h2 className="font-dela text-xl sm:text-3xl uppercase tracking-tighter text-[#09090B]">
            BOOK A GAMING SLOT
          </h2>
          <p className="font-space text-xs sm:text-sm text-[#09090B]/70 font-bold">
            Pick your station, date, and timing. Pay at the cafe counter when you arrive.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. Station Select */}
          <div>
            <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-2">
              1. PICK A GAMING STATION
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {stations.map((st) => (
                <div
                  key={st.id}
                  onClick={() => setStationId(st.id)}
                  className={`border-2 border-[#09090B] rounded-[10px] p-2.5 cursor-pointer transition-all min-h-[44px] ${
                    stationId === st.id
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                2. SELECT DATE
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                3. TIME WINDOW
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[10px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Duration */}
          <div>
            <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
              4. HOW MANY HOURS?
            </label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 5, 8].map((h) => (
                <button
                  type="button"
                  key={h}
                  onClick={() => setDurationHours(h)}
                  className={`flex-1 min-w-[55px] py-2 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase shadow-brutal-xs transition-all cursor-pointer min-h-[44px] flex items-center justify-center ${
                    durationHours === h
                      ? 'bg-[#09090B] text-[#D2E823]'
                      : 'bg-[#FFFFFF] text-[#09090B] hover:bg-[#D2E823]'
                  }`}
                >
                  {h === 8 ? '8H (NIGHT)' : `${h}H`}
                </button>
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
                    <button
                      type="button"
                      onClick={() => handleFoodQty(item.id, -1)}
                      className="w-7 h-7 rounded bg-[#F8F4E8] border border-[#09090B] flex items-center justify-center font-bold text-xs hover:bg-[#D2E823]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono-code text-xs font-bold w-4 text-center">
                      {foodQuantities[item.id] || 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFoodQty(item.id, 1)}
                      className="w-7 h-7 rounded bg-[#F8F4E8] border border-[#09090B] flex items-center justify-center font-bold text-xs hover:bg-[#D2E823]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                placeholder="GAMER TAG"
                value={gamerTag}
                onChange={(e) => setGamerTag(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs uppercase focus:outline-none min-h-[44px]"
              />
              <input
                type="text"
                required
                placeholder="YOUR NAME"
                value={gamerName}
                onChange={(e) => setGamerName(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
              />
              <input
                type="tel"
                required
                placeholder="PHONE / WHATSAPP"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
              />
            </div>
            <div className="mt-2">
              <input
                type="text"
                placeholder="SPECIAL REQUEST (OPTIONAL)"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          {/* Promo Code Box */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="PROMO CODE (TRY FIRSTBLOOD)"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="flex-1 bg-[#FFFFFF] border-2 border-[#09090B] rounded-[8px] px-3 py-2 font-mono-code text-xs uppercase font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
            />
            <button
              type="button"
              onClick={handleApplyPromo}
              className="px-4 py-2 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase shadow-brutal-xs hover:bg-[#09090B] hover:text-[#D2E823] transition-colors min-h-[44px]"
            >
              APPLY
            </button>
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

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full btn-brutal-acid py-3.5 text-sm rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[48px]"
          >
            <span>CONFIRM AND GET PASS</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
