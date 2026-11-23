'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Check, ArrowRight } from 'lucide-react';

const passTiers = [
  {
    id: 'pass-casual',
    name: 'HOURLY PLAY',
    price: '₹120',
    unit: 'PER HOUR',
    badge: 'STANDARD',
    isPopular: false,
    description: 'Pay as you go. Good for a quick couple of games after work or college.',
    features: [
      'Access to RTX 4070 PC or PS5',
      '280Hz high refresh screen',
      'Fast fiber internet with low ping',
      'Mechanical keyboard and mouse',
      'Order food and drinks to your desk',
    ],
    buttonText: 'BOOK HOURLY',
  },
  {
    id: 'pass-night',
    name: 'NIGHT PASS',
    price: '₹599',
    unit: '8 HOURS (10 PM TO 6 AM)',
    badge: 'POPULAR',
    isPopular: true,
    description: 'Play all night from 10 PM to 6 AM. Includes one free energy drink.',
    features: [
      '8 full hours of game time',
      'Access to RTX 4090 PCs and consoles',
      '1 free cold Red Bull or Monster',
      'Warm lighting and quiet night hours',
      'Breakfast tea or coffee in the morning',
    ],
    buttonText: 'BOOK NIGHT PASS',
  },
  {
    id: 'pass-bulk',
    name: '10-HOUR PACK',
    price: '₹899',
    unit: '10 HOURS BUNDLE',
    badge: 'SAVE ₹300',
    isPopular: false,
    description: 'Buy hours in advance and save money. Use your hours whenever you visit.',
    features: [
      '10 hours of gaming time',
      'Valid for 30 days from purchase',
      'Use on any PC or PS5 console',
      'Book your favorite seat in advance',
      'Share hours with one friend',
    ],
    buttonText: 'BUY 10-HR PACK',
  },
  {
    id: 'pass-vip',
    name: 'MONTHLY PASS',
    price: '₹5,999',
    unit: 'PER MONTH',
    badge: 'VIP ACCESS',
    isPopular: false,
    description: 'For frequent players. Includes 50 hours of time and locker access.',
    features: [
      '50 hours on RTX 4090 and racing sims',
      'Personal locker for your mouse and headset',
      'Free cold coffee on every visit',
      'Free entry to weekend tournaments',
      'Discounts on private 5-player room',
    ],
    buttonText: 'GET MONTHLY PASS',
  },
];

export default function PricingPasses() {
  const { setIsBookingModalOpen } = useGamingCafe();

  return (
    <section id="pricing" className="px-3 sm:px-6 md:px-8 max-w-7xl mx-auto py-12 md:py-16 border-t-2 border-[#09090B] overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-3">
        <div>
          <div className="inline-block px-3 py-1 bg-[#09090B] text-[#D2E823] font-mono-code text-xs font-bold uppercase rounded mb-2">
            RATES AND PASSES
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            SIMPLE PRICING
          </h2>
        </div>
        <p className="font-space font-medium text-xs sm:text-sm md:text-base text-[#09090B]/80 max-w-md">
          Pay by the hour, play all night on a night pass, or get discounted hour packs.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
        {passTiers.map((tier) => (
          <div
            key={tier.id}
            className={`border-2 border-[#09090B] rounded-[18px] p-5 sm:p-6 flex flex-col justify-between transition-all duration-150 relative shadow-brutal ${
              tier.isPopular
                ? 'bg-[#09090B] text-[#F8F4E8] lg:-translate-y-1'
                : 'bg-[#F8F4E8] text-[#09090B] hover:translate-x-[2px] hover:translate-y-[2px]'
            }`}
          >
            {/* Badge */}
            <div className="flex items-center justify-between mb-3">
              <span
                className={`px-2.5 py-0.5 rounded-[6px] font-mono-code text-[11px] font-bold border-2 border-[#09090B] uppercase ${
                  tier.isPopular
                    ? 'bg-[#D2E823] text-[#09090B]'
                    : 'bg-[#09090B] text-[#D2E823]'
                }`}
              >
                {tier.badge}
              </span>
            </div>

            {/* Title & Price */}
            <div>
              <h3
                className={`font-dela text-lg sm:text-xl uppercase tracking-tight mb-1.5 ${
                  tier.isPopular ? 'text-[#F8F4E8]' : 'text-[#09090B]'
                }`}
              >
                {tier.name}
              </h3>
              <p
                className={`font-space text-xs font-medium mb-4 ${
                  tier.isPopular ? 'text-[#F8F4E8]/80' : 'text-[#09090B]/75'
                }`}
              >
                {tier.description}
              </p>

              <div className="pb-4 mb-4 border-b-2 border-current/20">
                <span
                  className={`font-dela text-3xl sm:text-4xl tracking-tighter ${
                    tier.isPopular ? 'text-[#D2E823]' : 'text-[#09090B]'
                  }`}
                >
                  {tier.price}
                </span>
                <span className="block font-mono-code text-[11px] font-bold opacity-80 uppercase mt-0.5">
                  {tier.unit}
                </span>
              </div>

              {/* Features List */}
              <ul className="space-y-2 text-xs font-mono-code mb-6">
                {tier.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 stroke-[3] ${
                        tier.isPopular ? 'text-[#D2E823]' : 'text-[#09090B]'
                      }`}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Button with min-h-[44px] */}
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className={`w-full py-3 rounded-[10px] border-2 border-[#09090B] font-dela text-xs uppercase flex items-center justify-center gap-1.5 transition-all min-h-[44px] ${
                tier.isPopular
                  ? 'btn-brutal-acid shadow-brutal-xs'
                  : 'btn-brutal shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B]'
              }`}
            >
              <span>{tier.buttonText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
