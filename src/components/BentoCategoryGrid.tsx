'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Monitor, Gauge, Gamepad2, Users, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function BentoCategoryGrid() {
  const { stations, setSelectedStationForBooking, setIsBookingModalOpen } = useGamingCafe();

  const handleQuickBook = (categoryId: string) => {
    const station = stations.find((s) => s.category === categoryId) || stations[0];
    setSelectedStationForBooking(station);
    setIsBookingModalOpen(true);
  };

  return (
    <section id="stations" className="px-4 md:px-8 max-w-7xl mx-auto py-16 border-t-2 border-[#09090B]">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <div className="inline-block px-3 py-1 bg-[#09090B] text-[#D2E823] font-mono-code text-xs font-bold uppercase rounded mb-3">
            // HARDWARE ECOSYSTEM
          </div>
          <h2 className="font-dela text-3xl sm:text-5xl uppercase tracking-tighter text-[#09090B]">
            PICK YOUR WEAPON OF DESTRUCTION.
          </h2>
        </div>
        <p className="font-space font-medium text-sm md:text-base text-[#09090B]/80 max-w-md">
          Every station is custom-crafted for zero input lag, 1000Hz+ polling rate peripherals, and competitive esports standards.
        </p>
      </div>

      {/* Bento Grid: 1 large 2x2 and smaller 1x1 cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Large 2x2 Card: Dark #09090B background, 40% opacity mix-blend-overlay image */}
        <div
          className="md:col-span-2 lg:col-span-2 relative bg-[#09090B] border-2 border-[#09090B] rounded-[24px] p-6 sm:p-10 text-[#F8F4E8] overflow-hidden group transition-all duration-200 cursor-pointer"
          style={{ boxShadow: '8px 8px 0px 0px #09090B' }}
          onClick={() => handleQuickBook('god-pc')}
        >
          {/* Subtle Background Image with mix-blend-overlay at 40% opacity */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay transition-transform duration-700 group-hover:scale-105 pointer-events-none"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80')`,
            }}
          />

          <div className="relative z-10 flex flex-col justify-between h-full min-h-[380px]">
            {/* Card Header */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <span className="px-3 py-1 bg-[#D2E823] text-[#09090B] font-dela text-xs uppercase rounded-[6px] tracking-tight">
                  FLAGSHIP TIER
                </span>
                <span className="font-mono-code text-xs text-[#D2E823] font-bold">
                  ₹180 / HOUR
                </span>
              </div>
              <h3 className="font-dela text-3xl sm:text-5xl uppercase tracking-tighter text-[#F8F4E8] mb-3 group-hover:text-[#D2E823] transition-colors">
                RTX 4090 TITAN GOD-TIER
              </h3>
              <p className="font-space text-sm sm:text-base text-[#F8F4E8]/80 max-w-xl mb-6">
                Engineered for pro players who tolerate zero frame drops. Tuned for 360Hz locked esports titles like Valorant, CS2, and Apex Legends.
              </p>
            </div>

            {/* Hardware Spec Tags */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 my-2 border-y border-[#F8F4E8]/20 font-mono-code text-xs">
              <div>
                <span className="block text-[#D2E823] font-bold">GPU</span>
                <span className="text-[#F8F4E8]">RTX 4090 24GB</span>
              </div>
              <div>
                <span className="block text-[#D2E823] font-bold">MONITOR</span>
                <span className="text-[#F8F4E8]">360Hz BenQ ZOWIE</span>
              </div>
              <div>
                <span className="block text-[#D2E823] font-bold">KEYBOARD</span>
                <span className="text-[#F8F4E8]">Wooting 60HE Rapid</span>
              </div>
              <div>
                <span className="block text-[#D2E823] font-bold">CHAIR</span>
                <span className="text-[#F8F4E8]">Secretlab TITAN</span>
              </div>
            </div>

            {/* Bottom Action */}
            <div className="flex items-center justify-between pt-4 mt-2">
              <span className="text-xs font-mono-code text-[#D2E823] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D2E823] animate-ping" />
                AVAILABLE NOW // INSTANT ACCESS
              </span>
              <button className="btn-brutal-acid text-xs px-5 py-2.5 rounded-[8px] flex items-center gap-2">
                <span>RESERVE TITAN</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 1x1 Card: Fanatec GT3 Simulator */}
        <div
          className="relative bg-[#F8F4E8] border-2 border-[#09090B] rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-150 cursor-pointer bg-dot-pattern group hover:translate-x-[4px] hover:translate-y-[4px]"
          style={{ boxShadow: '4px 4px 0px 0px #09090B' }}
          onClick={() => handleQuickBook('sim-racing')}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] flex items-center justify-center">
                <Gauge className="w-5 h-5" />
              </div>
              <span className="font-mono-code text-xs font-bold text-[#09090B]">
                ₹260 / HOUR
              </span>
            </div>
            <h3 className="font-dela text-2xl uppercase tracking-tight text-[#09090B] mb-2 group-hover:text-[#09090B]">
              FANATEC DD2 SIM RACING
            </h3>
            <p className="font-space text-xs sm:text-sm text-[#09090B]/80 font-medium mb-4">
              25Nm Direct Drive wheel base, load-cell hydraulic pedals, Triple 32&quot; 240Hz curved panoramic screens.
            </p>
          </div>

          <div className="space-y-1.5 pt-3 border-t-2 border-[#09090B] text-xs font-mono-code">
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Assetto Corsa &amp; F1 24 Ready</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Sparco Circuit Racing Seat</span>
            </div>
          </div>

          <div className="pt-4 mt-2">
            <button className="w-full btn-brutal text-xs py-2.5 rounded-[8px] flex items-center justify-center gap-2">
              <span>BOOK SIM COCKPIT</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 1x1 Card: PS5 Pro Lounge */}
        <div
          className="relative bg-[#F8F4E8] border-2 border-[#09090B] rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-150 cursor-pointer bg-dot-pattern group hover:translate-x-[4px] hover:translate-y-[4px]"
          style={{ boxShadow: '4px 4px 0px 0px #09090B' }}
          onClick={() => handleQuickBook('ps5')}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] flex items-center justify-center">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <span className="font-mono-code text-xs font-bold text-[#09090B]">
                ₹140 / HOUR
              </span>
            </div>
            <h3 className="font-dela text-2xl uppercase tracking-tight text-[#09090B] mb-2">
              PS5 PRO 4K OLED POD
            </h3>
            <p className="font-space text-xs sm:text-sm text-[#09090B]/80 font-medium mb-4">
              65&quot; LG G3 OLED 120Hz display, dual DualSense Edge controllers, plush recliner couches for 1v1 battles.
            </p>
          </div>

          <div className="space-y-1.5 pt-3 border-t-2 border-[#09090B] text-xs font-mono-code">
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#09090B]" />
              <span>Tekken 8 &amp; EA FC 25</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#09090B]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#09090B]" />
              <span>500+ PS Plus Deluxe Library</span>
            </div>
          </div>

          <div className="pt-4 mt-2">
            <button className="w-full btn-brutal-acid text-xs py-2.5 rounded-[8px] flex items-center justify-center gap-2">
              <span>BOOK PS5 POD</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 1x1 Card: VIP 5-Man Boot Camp Suite */}
        <div
          className="md:col-span-2 lg:col-span-2 relative bg-[#F8F4E8] border-2 border-[#09090B] rounded-[24px] p-6 sm:p-8 flex flex-col justify-between transition-all duration-150 cursor-pointer bg-dot-pattern group hover:translate-x-[4px] hover:translate-y-[4px]"
          style={{ boxShadow: '4px 4px 0px 0px #09090B' }}
          onClick={() => handleQuickBook('vip-lounge')}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">
                  EXCLUSIVE SQUAD BOOTH
                </span>
                <h3 className="font-dela text-2xl sm:text-3xl uppercase tracking-tight text-[#09090B]">
                  THE WAR ROOM // 5-MAN VIP SUITE
                </h3>
              </div>
            </div>
            <span className="font-mono-code text-sm font-bold bg-[#09090B] text-[#D2E823] px-3 py-1 rounded-[6px] self-start sm:self-auto">
              ₹650 / HOUR (WHOLE SQUAD)
            </span>
          </div>

          <p className="font-space text-sm text-[#09090B]/85 font-medium mb-4 max-w-2xl">
            A private soundproof esports bootcamp chamber. 5 synchronized RTX 4080 Super rigs, 75&quot; coach tactical replay display, private Discord VLAN, and dedicated beverage bar.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-[#09090B]">
            <div className="flex items-center gap-4 text-xs font-mono-code font-bold">
              <span>★ 5x 280Hz RIGS</span>
              <span>★ PRIVATE MINI-BAR</span>
              <span>★ COACH TV</span>
            </div>
            <button className="btn-brutal text-xs px-5 py-2.5 rounded-[8px] flex items-center gap-2">
              <span>RESERVE SQUAD SUITE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
