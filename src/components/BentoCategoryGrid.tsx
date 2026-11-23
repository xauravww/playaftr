'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Gauge, Gamepad2, Users, ArrowUpRight, Check } from 'lucide-react';

export default function BentoCategoryGrid() {
  const { stations, setSelectedStationForBooking, setIsBookingModalOpen } = useGamingCafe();

  const handleQuickBook = (categoryId: string) => {
    const station = stations.find((s) => s.category === categoryId) || stations[0];
    setSelectedStationForBooking(station);
    setIsBookingModalOpen(true);
  };

  return (
    <section id="stations" className="px-3 sm:px-6 md:px-8 max-w-7xl mx-auto py-12 md:py-16 border-t-2 border-[#09090B] overflow-x-hidden">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-3">
        <div>
          <div className="inline-block px-3 py-1 bg-[#09090B] text-[#D2E823] font-mono-code text-xs font-bold uppercase rounded mb-2.5">
            GAMING HARDWARE
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl lg:text-5xl uppercase tracking-tighter text-[#09090B]">
            CHOOSE YOUR SETUP
          </h2>
        </div>
        <p className="font-space font-medium text-xs sm:text-sm md:text-base text-[#09090B]/80 max-w-md">
          Pick a high-FPS PC, a racing simulator, a PS5 on a big TV, or a private room for your whole squad.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
        {/* Large 2x2 Card: Dark #09090B background, 40% opacity mix-blend-overlay image */}
        <div
          className="md:col-span-2 lg:col-span-2 relative bg-[#09090B] border-2 border-[#09090B] rounded-[20px] md:rounded-[24px] p-5 sm:p-8 text-[#F8F4E8] overflow-hidden group transition-all duration-150 cursor-pointer shadow-brutal"
          onClick={() => handleQuickBook('god-pc')}
        >
          {/* Subtle Background Image with mix-blend-overlay at 40% opacity */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay transition-transform duration-500 group-hover:scale-105 pointer-events-none"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80')`,
            }}
          />

          <div className="relative z-10 flex flex-col justify-between h-full min-h-[300px] sm:min-h-[340px]">
            {/* Card Header */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="px-2.5 py-1 bg-[#D2E823] text-[#09090B] font-dela text-[11px] uppercase rounded-[6px]">
                  TOP PC SETUP
                </span>
                <span className="font-mono-code text-xs text-[#D2E823] font-bold">
                  ₹180 PER HOUR
                </span>
              </div>
              <h3 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#F8F4E8] mb-2 group-hover:text-[#D2E823] transition-colors">
                RTX 4090 GAMING PCS
              </h3>
              <p className="font-space text-xs sm:text-sm text-[#F8F4E8]/80 max-w-xl mb-5">
                Built for games like Valorant, CS2, and Apex Legends. Fast 360Hz refresh rate, low ping, and zero frame drops.
              </p>
            </div>

            {/* Hardware Spec Tags */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 py-3 my-2 border-y border-[#F8F4E8]/20 font-mono-code text-[11px]">
              <div>
                <span className="block text-[#D2E823] font-bold">GRAPHICS</span>
                <span className="text-[#F8F4E8]">RTX 4090 24GB</span>
              </div>
              <div>
                <span className="block text-[#D2E823] font-bold">SCREEN</span>
                <span className="text-[#F8F4E8]">360Hz BenQ ZOWIE</span>
              </div>
              <div>
                <span className="block text-[#D2E823] font-bold">KEYBOARD</span>
                <span className="text-[#F8F4E8]">Wooting 60HE</span>
              </div>
              <div>
                <span className="block text-[#D2E823] font-bold">SEATING</span>
                <span className="text-[#F8F4E8]">Secretlab Titan</span>
              </div>
            </div>

            {/* Bottom Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 mt-1">
              <span className="text-xs font-mono-code text-[#D2E823] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D2E823]" />
                AVAILABLE NOW : INSTANT ACCESS
              </span>
              <button className="btn-brutal-acid text-xs px-4 py-3 rounded-[8px] flex items-center justify-center gap-1.5 min-h-[44px]">
                <span>BOOK AN RTX 4090</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 1x1 Card: Fanatec GT3 Simulator */}
        <div
          className="relative bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] md:rounded-[24px] p-5 sm:p-6 flex flex-col justify-between transition-all duration-150 cursor-pointer bg-dot-pattern group hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal"
          onClick={() => handleQuickBook('sim-racing')}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                <Gauge className="w-5 h-5" />
              </div>
              <span className="font-mono-code text-xs font-bold text-[#09090B]">
                ₹260 PER HOUR
              </span>
            </div>
            <h3 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B] mb-2">
              RACING SIMULATOR
            </h3>
            <p className="font-space text-xs sm:text-sm text-[#09090B]/80 font-medium mb-3">
              Direct drive steering wheel with force feedback, racing pedals, and three curved screens.
            </p>
          </div>

          <div className="space-y-1.5 pt-3 border-t-2 border-[#09090B] text-xs font-mono-code">
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <Check className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Assetto Corsa &amp; F1 ready</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <Check className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Sparco racing bucket seat</span>
            </div>
          </div>

          <div className="pt-4 mt-1">
            <button className="w-full btn-brutal text-xs py-3 rounded-[8px] flex items-center justify-center gap-1.5 min-h-[44px]">
              <span>BOOK SIMULATOR</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 1x1 Card: PS5 Pro Lounge */}
        <div
          className="relative bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] md:rounded-[24px] p-5 sm:p-6 flex flex-col justify-between transition-all duration-150 cursor-pointer bg-dot-pattern group hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal"
          onClick={() => handleQuickBook('ps5')}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <span className="font-mono-code text-xs font-bold text-[#09090B]">
                ₹140 PER HOUR
              </span>
            </div>
            <h3 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B] mb-2">
              PS5 OLED COUCH POD
            </h3>
            <p className="font-space text-xs sm:text-sm text-[#09090B]/80 font-medium mb-3">
              65-inch 4K OLED TV with comfortable couches. Great for FIFA, Tekken, and split-screen co-op.
            </p>
          </div>

          <div className="space-y-1.5 pt-3 border-t-2 border-[#09090B] text-xs font-mono-code">
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <Check className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Tekken 8 &amp; EA FC 25</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <Check className="w-3.5 h-3.5 text-[#09090B]" />
              <span>500+ PlayStation games library</span>
            </div>
          </div>

          <div className="pt-4 mt-1">
            <button className="w-full btn-brutal-acid text-xs py-3 rounded-[8px] flex items-center justify-center gap-1.5 min-h-[44px]">
              <span>BOOK PS5 POD</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 1x1 Card: VIP 5-Man Squad Suite */}
        <div
          className="md:col-span-2 lg:col-span-2 relative bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] md:rounded-[24px] p-5 sm:p-7 flex flex-col justify-between transition-all duration-150 cursor-pointer bg-dot-pattern group hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal"
          onClick={() => handleQuickBook('vip-lounge')}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="font-mono-code text-[10px] font-bold text-[#09090B]/70 uppercase">
                  PRIVATE ROOM
                </span>
                <h3 className="font-dela text-xl sm:text-2xl uppercase tracking-tight text-[#09090B]">
                  THE SQUAD ROOM (5 PCS)
                </h3>
              </div>
            </div>
            <span className="font-mono-code text-xs font-bold bg-[#09090B] text-[#D2E823] px-3 py-1 rounded-[6px] self-start sm:self-auto">
              ₹650 PER HOUR (ALL 5 PLAYERS)
            </span>
          </div>

          <p className="font-space text-xs sm:text-sm text-[#09090B]/85 font-medium mb-4 max-w-2xl">
            A soundproof private room with 5 gaming PCs, a big TV for watching replays, private voice comms, and a snack fridge.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-[#09090B]">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-code font-bold">
              <span>5x 280Hz PCS</span>
              <span>PRIVATE FRIDGE</span>
              <span>75-INCH REPLAY TV</span>
            </div>
            <button className="btn-brutal text-xs px-4 py-2.5 rounded-[8px] flex items-center justify-center gap-1.5 min-h-[44px]">
              <span>RESERVE SQUAD ROOM</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
