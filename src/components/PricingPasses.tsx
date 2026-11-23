'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Check, Zap, Sparkles, ArrowRight } from 'lucide-react';

const passTiers = [
  {
    id: 'pass-casual',
    name: 'CASUAL FRAGGER',
    price: '₹120',
    unit: 'PER HOUR',
    badge: 'PAY AS YOU PLAY',
    isPopular: false,
    description: 'Perfect for quick ranked grinds, 1v1 scrims, or casual sessions with squad.',
    features: [
      'Access to Pro Ranked RTX 4070 Ti Rigs',
      '280Hz Fast-IPS Gaming Monitors',
      'Zero-Latency 1000Mbps Fiber WAN',
      'Standard Esports Peripherals',
      'In-seat Cafe Ordering',
    ],
    buttonText: 'BOOK HOURLY',
  },
  {
    id: 'pass-night',
    name: 'NIGHT OWL MARATHON',
    price: '₹599',
    unit: '8 HOURS (10PM - 6AM)',
    badge: '★ BEST SELLER',
    isPopular: true,
    description: 'The legendary all-night LAN marathon. Lock in from dusk till dawn with fellow night warriors.',
    features: [
      'Uncapped 8 Hours Non-Stop Gaming',
      'Access to RTX 4090 & God-Tier Rigs',
      '1x Free Chilled Red Bull or Monster',
      'Midnight Cheesy Snack Basket',
      'Acoustic Warm Lighting & Discord Comms',
    ],
    buttonText: 'LOCK NIGHT PASS',
  },
  {
    id: 'pass-bulk',
    name: 'PRO 10-HR PACK',
    price: '₹899',
    unit: '10 HOURS BUNDLE',
    badge: 'SAVE 35%',
    isPopular: false,
    description: 'Flexible digital credits. Use across multiple visits anytime within 30 days.',
    features: [
      '10 Hours of Pure High-FPS Game Time',
      'Save over ₹350 compared to hourly',
      'Priority Slot Pre-Booking Online',
      'Valid on Both PC & PS5 Consoles',
      'Transferable Wallet Credits',
    ],
    buttonText: 'GRAB 10-HR PACK',
  },
  {
    id: 'pass-vip',
    name: 'VIP GOD-TIER GUILD',
    price: '₹5,999',
    unit: 'PER MONTH',
    badge: 'ELITE ACCESS',
    isPopular: false,
    description: 'The ultimate esports membership for tournament contenders and serious creators.',
    features: [
      '50 Hours God-Tier 4090 & Sim Rig Credits',
      'Personal Gear Locker for Keyboard & Mouse',
      'Unlimited Free Coffee & Energy Drinks',
      '100% Free Entry to All LAN Tournaments',
      'VIP War Room 5-Man Suite Discounts',
    ],
    buttonText: 'JOIN VIP GUILD',
  },
];

export default function PricingPasses() {
  const { setIsBookingModalOpen } = useGamingCafe();

  return (
    <section id="pricing" className="px-4 md:px-8 max-w-7xl mx-auto py-16 border-t-2 border-[#09090B]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <div className="inline-block px-3 py-1 bg-[#09090B] text-[#D2E823] font-mono-code text-xs font-bold uppercase rounded mb-3">
            // RATES &amp; MEMBERSHIP PASSES
          </div>
          <h2 className="font-dela text-3xl sm:text-5xl uppercase tracking-tighter text-[#09090B]">
            TRANSPARENT PRICING. NO HIDDEN FEES.
          </h2>
        </div>
        <p className="font-space font-medium text-sm md:text-base text-[#09090B]/80 max-w-md">
          Pick hourly drop-ins, smash an all-night lock-in, or join the monthly VIP guild with personal gear lockers.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {passTiers.map((tier) => (
          <div
            key={tier.id}
            className={`border-2 border-[#09090B] rounded-[20px] p-6 flex flex-col justify-between transition-all duration-150 relative ${
              tier.isPopular
                ? 'bg-[#09090B] text-[#F8F4E8] shadow-brutal-xl scale-100 lg:-translate-y-2'
                : 'bg-[#F8F4E8] text-[#09090B] shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px]'
            }`}
          >
            {/* Badge */}
            <div className="flex items-center justify-between mb-4">
              <span
                className={`px-2.5 py-1 rounded-[6px] font-mono-code text-[11px] font-bold border-2 border-[#09090B] uppercase ${
                  tier.isPopular
                    ? 'bg-[#D2E823] text-[#09090B] shadow-brutal-xs'
                    : 'bg-[#09090B] text-[#D2E823]'
                }`}
              >
                {tier.badge}
              </span>
            </div>

            {/* Title & Price */}
            <div>
              <h3
                className={`font-dela text-xl uppercase tracking-tight mb-2 ${
                  tier.isPopular ? 'text-[#F8F4E8]' : 'text-[#09090B]'
                }`}
              >
                {tier.name}
              </h3>
              <p
                className={`font-space text-xs font-medium mb-6 ${
                  tier.isPopular ? 'text-[#F8F4E8]/80' : 'text-[#09090B]/75'
                }`}
              >
                {tier.description}
              </p>

              <div className="pb-6 mb-6 border-b-2 border-current/20">
                <span
                  className={`font-dela text-4xl tracking-tighter ${
                    tier.isPopular ? 'text-[#D2E823]' : 'text-[#09090B]'
                  }`}
                >
                  {tier.price}
                </span>
                <span className="block font-mono-code text-[11px] font-bold opacity-80 uppercase mt-1">
                  {tier.unit}
                </span>
              </div>

              {/* Features List */}
              <ul className="space-y-2.5 text-xs font-mono-code mb-8">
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

            {/* Action Button */}
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className={`w-full py-3 rounded-[10px] border-2 border-[#09090B] font-dela text-xs uppercase flex items-center justify-center gap-2 transition-all ${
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
