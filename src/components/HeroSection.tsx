'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { ArrowRight } from 'lucide-react';

export default function HeroSection() {
  const { setIsBookingModalOpen } = useGamingCafe();

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pt-8 pb-14 md:pt-14 md:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Side: 7 Columns */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="inline-block px-3 py-1 bg-[#D2E823] border-2 border-[#09090B] rounded-full text-xs font-mono-code font-bold uppercase shadow-brutal-xs mb-4">
            Hauz Khas, New Delhi • Open 24 hours
          </div>

          <h1 className="font-dela text-3xl sm:text-5xl lg:text-6xl uppercase tracking-tight text-[#09090B] mb-4 leading-tight">
            Gaming cafe with RTX 4090 PCs and PS5 pods
          </h1>

          <p className="font-space text-base sm:text-lg text-[#09090B]/80 max-w-xl mb-6">
            From ₹120 an hour. BenQ 360Hz monitors, direct-drive racing simulators, and dual 1000Mbps fiber internet. Walk in anytime or reserve your seat online.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className="btn-brutal-acid text-xs sm:text-sm px-6 py-3.5 rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[44px]"
            >
              <span>Book a station</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#stations"
              className="btn-brutal-outline text-xs sm:text-sm px-6 py-3.5 rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[44px]"
            >
              <span>See stations and prices</span>
            </a>
          </div>

          {/* Hard facts strip */}
          <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-8 pt-6 border-t-2 border-[#09090B] w-full max-w-lg">
            <div>
              <span className="font-dela text-xl sm:text-2xl text-[#09090B] block">₹120</span>
              <span className="font-mono-code text-[11px] text-[#09090B]/70 uppercase">Starting rate / hr</span>
            </div>
            <div className="border-l-2 border-[#09090B] pl-3 sm:pl-6">
              <span className="font-dela text-xl sm:text-2xl text-[#09090B] block">360Hz</span>
              <span className="font-mono-code text-[11px] text-[#09090B]/70 uppercase">BenQ Zowie screens</span>
            </div>
            <div className="border-l-2 border-[#09090B] pl-3 sm:pl-6">
              <span className="font-dela text-xl sm:text-2xl text-[#09090B] block">24/7</span>
              <span className="font-mono-code text-[11px] text-[#09090B]/70 uppercase">Always open</span>
            </div>
          </div>
        </div>

        {/* Right Side: 5 Columns with real photograph */}
        <div className="lg:col-span-5">
          <div className="relative rounded-[20px] border-2 border-[#09090B] overflow-hidden bg-[#09090B] shadow-brutal-lg">
            <div className="relative h-[280px] sm:h-[380px] w-full">
              <img
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80"
                alt="PlayAftr gaming station"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
