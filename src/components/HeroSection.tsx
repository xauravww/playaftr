'use client';

import React from 'react';
import Image from 'next/image';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Zap, Play, Flame, Cpu, ArrowUpRight, ShieldCheck, Wifi } from 'lucide-react';

export default function HeroSection() {
  const { setIsBookingModalOpen, stats } = useGamingCafe();

  return (
    <section className="relative px-4 md:px-8 max-w-7xl mx-auto pt-8 pb-16 md:pt-14 md:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Side: 7 Columns */}
        <div className="lg:col-span-7 flex flex-col items-start z-10">
          {/* Pill Sticker Badge (Rotated -2 deg, #D2E823 background, 2px border) */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#D2E823] border-2 border-[#09090B] rounded-full text-xs md:text-sm font-dela text-[#09090B] shadow-brutal-xs -rotate-2 mb-6 hover:rotate-0 transition-transform cursor-default select-none">
            <span className="w-2.5 h-2.5 rounded-full bg-[#09090B] animate-ping" />
            <Zap className="w-4 h-4 fill-[#09090B]" />
            <span>★ 1000MBPS DUAL FIBER // 24/7 OPEN LAN</span>
          </div>

          {/* Massive Display Text: font-size 8rem, line-height 0.85 with glitch-on-hover */}
          <h1 className="font-dela text-5xl sm:text-7xl lg:text-[7.2rem] xl:text-[8rem] leading-[0.85] tracking-tighter uppercase text-[#09090B] mb-6 select-none">
            <span className="glitch-hover block">PLAY</span>
            <span className="glitch-hover block text-transparent [-webkit-text-stroke:2.5px_#09090B] hover:text-[#09090B] transition-colors">
              AFTR.
            </span>
          </h1>

          {/* Punchy Subtitle in Space Grotesk */}
          <p className="font-space text-lg md:text-xl font-bold text-[#09090B]/85 max-w-xl mb-8 leading-snug">
            India&apos;s apex gaming sanctuary. RTX 4090 liquid monsters, 360Hz esports displays, Fanatec Direct-Drive motion rigs, and private 5-man tournament suites. Zero lag. Pure adrenaline.
          </p>

          {/* Call-to-action buttons */}
          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            {/* Primary Booking Button */}
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className="btn-brutal-acid text-base md:text-lg px-8 py-5 rounded-[12px] shadow-brutal flex items-center gap-3 w-full sm:w-auto justify-center"
            >
              <Zap className="w-5 h-5 fill-[#09090B]" />
              <span>BOOK A RIG NOW</span>
              <ArrowUpRight className="w-5 h-5" />
            </button>

            {/* Secondary CTA Button (20px padding, 2px border, 8px shadow) */}
            <a
              href="#games"
              className="inline-flex items-center justify-center gap-2 p-[20px] bg-[#F8F4E8] text-[#09090B] border-2 border-[#09090B] rounded-[12px] font-dela text-sm md:text-base tracking-tight uppercase hover:bg-[#D2E823] hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] transition-all w-full sm:w-auto text-center"
              style={{ boxShadow: '8px 8px 0px 0px #09090B' }}
            >
              <Play className="w-4 h-4 fill-[#09090B]" />
              <span>EXPLORE GAMES (150+)</span>
            </a>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 md:gap-4 mt-10 pt-6 border-t-2 border-[#09090B] w-full max-w-lg">
            <div className="flex flex-col">
              <span className="font-dela text-2xl md:text-3xl text-[#09090B]">360Hz</span>
              <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">BENQ ZOWIE OLED</span>
            </div>
            <div className="flex flex-col border-l-2 border-[#09090B] pl-3 md:pl-4">
              <span className="font-dela text-2xl md:text-3xl text-[#09090B]">2 ms</span>
              <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">FIBER LATENCY</span>
            </div>
            <div className="flex flex-col border-l-2 border-[#09090B] pl-3 md:pl-4">
              <span className="font-dela text-2xl md:text-3xl text-[#09090B]">24/7</span>
              <span className="font-mono-code text-[11px] font-bold text-[#09090B]/70 uppercase">ALL-NIGHT LAN</span>
            </div>
          </div>
        </div>

        {/* Right Side: 5 Columns */}
        <div className="lg:col-span-5 relative mt-6 lg:mt-0">
          {/* Main Hero Card (32px border-radius, #09090B border) */}
          <div className="relative rounded-[32px] border-2 border-[#09090B] bg-[#09090B] overflow-hidden shadow-brutal-xl group">
            {/* Background Image Container */}
            <div className="relative h-[380px] sm:h-[480px] w-full overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80"
                alt="PlayAftr Battle Station"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-transparent opacity-80" />
            </div>

            {/* Bottom Spec Summary Inside Card */}
            <div className="absolute bottom-0 inset-x-0 p-6 bg-[#09090B]/95 border-t-2 border-[#09090B] text-[#F8F4E8]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-dela text-lg text-[#D2E823] tracking-tight">
                  STATION #01 // GOD-TIER RIG
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D2E823] text-[#09090B] font-mono-code text-xs font-bold">
                  RTX 4090
                </span>
              </div>
              <p className="font-space text-xs text-[#F8F4E8]/80 font-medium">
                Intel Core i9-14900KS • 360Hz DyAc 2 • Wooting 60HE Rapid Trigger • Secretlab TITAN
              </p>
            </div>

            {/* Top Right Live Badge */}
            <div className="absolute top-4 right-4 bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] px-3 py-1.5 rounded-full text-xs font-dela flex items-center gap-2 shadow-brutal-xs">
              <span className="w-2 h-2 rounded-full bg-[#D2E823] animate-pulse" />
              <span>LIVE ON-SITE</span>
            </div>
          </div>

          {/* Floating Asset Card: box-shadow 8px 8px 0px 0px #09090B, overlapping main image */}
          <div
            className="absolute -bottom-6 -left-4 sm:-left-8 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[16px] p-4 sm:p-5 max-w-[280px] sm:max-w-[320px] z-20 animate-float"
            style={{ boxShadow: '8px 8px 0px 0px #09090B' }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-[#D2E823] border-2 border-[#09090B] flex items-center justify-center font-dela text-[#09090B] text-lg">
                ⚡
              </div>
              <div>
                <div className="font-dela text-sm text-[#09090B]">SERVER STATUS</div>
                <div className="font-mono-code text-[11px] font-bold text-[#09090B]/70 flex items-center gap-1">
                  <Wifi className="w-3 h-3 text-[#09090B]" />
                  <span>1000 MBPS LEASED // 2MS</span>
                </div>
              </div>
            </div>
            <div className="pt-2 border-t-2 border-[#09090B] flex items-center justify-between text-xs font-bold font-mono-code">
              <span className="text-[#09090B]/70">OCCUPANCY:</span>
              <span className="bg-[#09090B] text-[#D2E823] px-2 py-0.5 rounded font-dela text-[11px]">
                {stats.occupancyPercent}% ACTIVE
              </span>
            </div>
          </div>

          {/* Additional Floating Sticker Card (Top Left) */}
          <div
            className="absolute -top-4 -right-2 sm:-right-6 bg-[#D2E823] border-2 border-[#09090B] rounded-[12px] px-3.5 py-2 font-dela text-xs text-[#09090B] rotate-3 animate-float-delayed z-20"
            style={{ boxShadow: '4px 4px 0px 0px #09090B' }}
          >
            🔥 20% OFF CODE: FIRSTBLOOD
          </div>
        </div>
      </div>
    </section>
  );
}
