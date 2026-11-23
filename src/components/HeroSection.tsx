'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Play, ArrowUpRight, Wifi } from 'lucide-react';

export default function HeroSection() {
  const { setIsBookingModalOpen, stats } = useGamingCafe();

  return (
    <section className="relative px-3 sm:px-6 md:px-8 max-w-7xl mx-auto pt-6 pb-12 md:pt-12 md:pb-20 overflow-x-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Side: 7 Columns */}
        <div className="lg:col-span-7 flex flex-col items-start z-10">
          {/* Pill Sticker Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#D2E823] border-2 border-[#09090B] rounded-full text-xs font-dela text-[#09090B] shadow-brutal-xs -rotate-1 mb-4 select-none">
            <span className="w-2.5 h-2.5 rounded-full bg-[#09090B]" />
            <span>FAST FIBER INTERNET : OPEN 24/7 IN DELHI</span>
          </div>

          {/* Display Text with glitch-on-hover */}
          <h1 className="font-dela text-4xl sm:text-6xl md:text-7xl lg:text-[6.5rem] xl:text-[7.5rem] leading-[0.9] tracking-tighter uppercase text-[#09090B] mb-5 select-none break-words max-w-full">
            <span className="glitch-hover block">PLAY</span>
            <span className="glitch-hover block text-transparent [-webkit-text-stroke:2px_#09090B] hover:text-[#09090B] transition-colors">
              AFTR.
            </span>
          </h1>

          {/* Simple plain English description */}
          <p className="font-space text-base md:text-lg font-bold text-[#09090B]/85 max-w-xl mb-7 leading-normal">
            Delhi&apos;s gaming cafe with RTX 4090 PCs, 360Hz monitors, PS5 pods, and racing setups. Walk in anytime or book a seat online to skip the wait.
          </p>

          {/* Action buttons with touch target >= 44px */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
            {/* Primary Booking Button */}
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className="btn-brutal-acid text-sm md:text-base px-6 py-4 rounded-[12px] shadow-brutal flex items-center justify-center gap-2 min-h-[48px]"
            >
              <span>BOOK A SEAT NOW</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            {/* Secondary CTA Button */}
            <a
              href="#games"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#F8F4E8] text-[#09090B] border-2 border-[#09090B] rounded-[12px] font-dela text-xs md:text-sm tracking-tight uppercase hover:bg-[#D2E823] hover:translate-x-[2px] hover:translate-y-[2px] transition-all min-h-[48px] text-center"
              style={{ boxShadow: '4px 4px 0px 0px #09090B' }}
            >
              <Play className="w-3.5 h-3.5 fill-[#09090B]" />
              <span>SEE ALL GAMES (150+)</span>
            </a>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-8 pt-5 border-t-2 border-[#09090B] w-full max-w-lg">
            <div className="flex flex-col">
              <span className="font-dela text-xl sm:text-3xl text-[#09090B]">360Hz</span>
              <span className="font-mono-code text-[10px] sm:text-[11px] font-bold text-[#09090B]/70 uppercase">FAST SCREENS</span>
            </div>
            <div className="flex flex-col border-l-2 border-[#09090B] pl-2 sm:pl-4">
              <span className="font-dela text-xl sm:text-3xl text-[#09090B]">2 ms</span>
              <span className="font-mono-code text-[10px] sm:text-[11px] font-bold text-[#09090B]/70 uppercase">FIBER PING</span>
            </div>
            <div className="flex flex-col border-l-2 border-[#09090B] pl-2 sm:pl-4">
              <span className="font-dela text-xl sm:text-3xl text-[#09090B]">24/7</span>
              <span className="font-mono-code text-[10px] sm:text-[11px] font-bold text-[#09090B]/70 uppercase">ALWAYS OPEN</span>
            </div>
          </div>
        </div>

        {/* Right Side: 5 Columns */}
        <div className="lg:col-span-5 relative mt-6 lg:mt-0">
          {/* Main Hero Card */}
          <div className="relative rounded-[24px] sm:rounded-[32px] border-2 border-[#09090B] bg-[#09090B] overflow-hidden shadow-brutal-lg group">
            <div className="relative h-[300px] sm:h-[420px] w-full overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80"
                alt="PlayAftr Gaming Station"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-transparent opacity-80" />
            </div>

            {/* Bottom Spec Summary Inside Card */}
            <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 bg-[#09090B]/95 border-t-2 border-[#09090B] text-[#F8F4E8]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-dela text-sm sm:text-base text-[#D2E823] tracking-tight">
                  STATION 01 : RTX 4090 PC
                </span>
                <span className="px-2 py-0.5 rounded bg-[#D2E823] text-[#09090B] font-mono-code text-[11px] font-bold">
                  360Hz
                </span>
              </div>
              <p className="font-space text-xs text-[#F8F4E8]/80 font-medium">
                Intel i9, BenQ 360Hz screen, mechanical keyboard, Secretlab chair
              </p>
            </div>

            {/* Top Right Live Badge */}
            <div className="absolute top-3 right-3 bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] px-2.5 py-1 rounded-full text-xs font-dela flex items-center gap-1.5 shadow-brutal-xs">
              <span className="w-2 h-2 rounded-full bg-[#D2E823]" />
              <span>LIVE IN CAFE</span>
            </div>
          </div>

          {/* Floating Asset Card */}
          <div
            className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-4 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[14px] p-3.5 sm:p-4 max-w-full sm:max-w-[280px] z-20 sm:animate-float shadow-brutal"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center font-dela text-[#09090B] text-xs shrink-0">
                LAN
              </div>
              <div>
                <div className="font-dela text-xs text-[#09090B]">INTERNET SPEED</div>
                <div className="font-mono-code text-[10px] font-bold text-[#09090B]/70 flex items-center gap-1">
                  <Wifi className="w-3 h-3 text-[#09090B]" />
                  <span>1000 MBPS DUAL LINE (2MS)</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t-2 border-[#09090B] flex items-center justify-between text-xs font-mono-code font-bold">
              <span className="text-[#09090B]/70">SEATS OCCUPIED:</span>
              <span className="bg-[#09090B] text-[#D2E823] px-2 py-0.5 rounded font-dela text-[10px]">
                {stats.occupancyPercent}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
