'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { OPENING_HOURS } from '@/lib/place';
import { ArrowRight } from 'lucide-react';

export default function HeroSection() {
  const { setIsBookingModalOpen, games } = useGamingCafe();

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pt-6 pb-10 md:pt-10 md:pb-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center">
        {/* Left Side: 7 Columns */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <div className="inline-block px-3 py-1 bg-[#D2E823] border-2 border-[#09090B] rounded-full text-xs font-mono-code font-bold uppercase shadow-brutal-xs mb-4">
            Sector 5, Gurgaon • Open {OPENING_HOURS}
          </div>

          <h1 className="font-dela text-2xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-[#09090B] mb-3 leading-tight">
            No PC? No problem,{" "}
            <span className="inline-block px-3 py-0.5 bg-[#D2E823] border-2 border-[#09090B] shadow-brutal-xs -rotate-1">
              just play
            </span>
          </h1>

          <p className="font-space text-sm sm:text-base text-[#09090B]/80 max-w-md mb-6">
            Play GTA 6, EA Sports FC 26, Tekken 8 and {Math.max(games.length - 3, 0)} more PS4 and PS5 games on our consoles, with proper seating and space.
          </p>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className="btn-brutal-acid text-xs sm:text-sm px-6 py-3.5 rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[44px]"
            >
              <span>Book a slot</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#games"
              className="btn-brutal-outline text-xs sm:text-sm px-6 py-3.5 rounded-[10px] shadow-brutal flex items-center justify-center gap-2 min-h-[44px]"
            >
              <span>Browse games</span>
            </a>
          </div>
        </div>

        {/* Right Side: 5 Columns with hero image */}
        <div className="lg:col-span-5">
          <div className="relative rounded-[20px] border-2 border-[#09090B] overflow-hidden bg-[#09090B] shadow-brutal-lg">
            <div className="relative h-[280px] sm:h-[380px] w-full">
              <div className="crt-frame absolute inset-0">
                <img
                  src="/art/hero.png"
                  alt="PlayAftr arcade lobby"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
