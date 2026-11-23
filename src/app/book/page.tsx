'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { BookingAddon } from '@/types';
import { ArrowLeft, Plus, Minus, ArrowRight } from 'lucide-react';
import BookingTicketModal from '@/components/BookingTicketModal';

const timeSlots = [
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 05:00 PM',
  '05:00 PM - 08:00 PM',
  '08:00 PM - 10:00 PM',
  '10:00 PM - 06:00 AM (NIGHT PASS)',
];

export default function BookPage() {
  const { stations, foodMenu, createBooking, selectedStationForBooking } = useGamingCafe();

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
      alert('Invalid code. Try "FIRSTBLOOD" for 20% off.');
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
      alert('Please enter your Gamer Tag, Name, and Phone number.');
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
  };

  return (
    <div className="min-h-screen bg-[#F8F4E8] text-[#09090B] py-6 sm:py-10 px-3 sm:px-6 md:px-8 overflow-x-hidden">
      <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] border-2 border-[#09090B] bg-[#F8F4E8] font-dela text-xs text-[#09090B] shadow-brutal-xs hover:bg-[#D2E823] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        {/* Title */}
        <div className="mb-6">
          <div className="inline-block px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            ONLINE RESERVATION
          </div>
          <h1 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            BOOK A GAMING RIG
          </h1>
          <p className="font-space text-xs sm:text-sm text-[#09090B]/80 font-bold max-w-xl">
            Choose your station and time. No waiting in line when you visit.
          </p>
        </div>

        {/* The Form Card */}
        <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[20px] sm:rounded-[24px] p-4 sm:p-8 shadow-brutal-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Rig Selection */}
            <div>
              <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-2">
                1. SELECT YOUR STATION
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {stations.map((st) => (
                  <div
                    key={st.id}
                    onClick={() => setStationId(st.id)}
                    className={`border-2 border-[#09090B] rounded-[12px] p-3 cursor-pointer transition-all min-h-[44px] ${
                      stationId === st.id
                        ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs'
                        : 'bg-[#F8F4E8] text-[#09090B] hover:bg-[#D2E823]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-dela text-xs uppercase truncate max-w-[180px]">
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

            {/* 2. Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                  2. RESERVATION DATE
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[10px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
                />
              </div>

              <div>
                <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                  3. TIME SLOT
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full bg-[#F8F4E8] border-2 border-[#09090B] rounded-[10px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none uppercase min-h-[44px]"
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
                4. DURATION (HOURS)
              </label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 5, 8].map((h) => (
                  <button
                    type="button"
                    key={h}
                    onClick={() => setDurationHours(h)}
                    className={`flex-1 min-w-[55px] py-2.5 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase shadow-brutal-xs transition-all cursor-pointer min-h-[44px] flex items-center justify-center ${
                      durationHours === h
                        ? 'bg-[#09090B] text-[#D2E823]'
                        : 'bg-[#F8F4E8] text-[#09090B] hover:bg-[#D2E823]'
                    }`}
                  >
                    {h === 8 ? '8H (NIGHT)' : `${h}H`}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Food & Drinks */}
            <div>
              <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                5. PRE-ORDER FOOD OR DRINKS (OPTIONAL)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {foodMenu.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[10px] p-2.5 flex items-center justify-between shadow-brutal-xs"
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
                        className="w-7 h-7 rounded bg-[#FFFFFF] border border-[#09090B] flex items-center justify-center font-bold text-xs hover:bg-[#D2E823]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono-code text-xs font-bold w-4 text-center">
                        {foodQuantities[item.id] || 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleFoodQty(item.id, 1)}
                        className="w-7 h-7 rounded bg-[#FFFFFF] border border-[#09090B] flex items-center justify-center font-bold text-xs hover:bg-[#D2E823]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Contact Details */}
            <div>
              <label className="font-dela text-xs sm:text-sm uppercase text-[#09090B] block mb-1.5">
                6. YOUR CONTACT DETAILS
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="GAMER TAG"
                  value={gamerTag}
                  onChange={(e) => setGamerTag(e.target.value)}
                  className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] uppercase shadow-brutal-xs focus:outline-none min-h-[44px]"
                />
                <input
                  type="text"
                  required
                  placeholder="FULL NAME"
                  value={gamerName}
                  onChange={(e) => setGamerName(e.target.value)}
                  className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
                />
                <input
                  type="tel"
                  required
                  placeholder="PHONE NUMBER"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] p-2.5 font-mono-code text-xs font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
                />
              </div>
            </div>

            {/* Promo Code */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="PROMO CODE (e.g. FIRSTBLOOD)"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="flex-1 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[8px] px-3 py-2 font-mono-code text-xs uppercase font-bold text-[#09090B] shadow-brutal-xs focus:outline-none min-h-[44px]"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-[8px] font-dela text-xs uppercase shadow-brutal-xs hover:bg-[#09090B] hover:text-[#D2E823] transition-colors min-h-[44px]"
              >
                APPLY
              </button>
            </div>

            {/* Price Breakdown */}
            <div className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[12px] p-4 font-mono-code text-xs space-y-1.5 shadow-brutal">
              <div className="flex justify-between">
                <span>Station: {currentStation?.name} ({durationHours}h)</span>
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
                  <span>Discount ({appliedPromo})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="pt-2 border-t-2 border-[#09090B] flex justify-between items-center text-sm font-dela text-[#09090B]">
                <span>TOTAL AMOUNT</span>
                <span className="text-xl text-[#09090B]">₹{totalAmount}</span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full btn-brutal-acid py-3.5 text-sm sm:text-base rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[48px]"
            >
              <span>CONFIRM BOOKING &amp; GET PASS</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Ticket Modal */}
      <BookingTicketModal />
    </div>
  );
}
