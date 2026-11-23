'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { StationCategory, GamingStation } from '@/types';
import { Monitor, Cpu, Sparkles, Check, ArrowRight, ShieldCheck, Clock } from 'lucide-react';

const categories: { id: StationCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'ALL RIGS' },
  { id: 'god-pc', label: 'RTX 4090 GOD-TIER' },
  { id: 'pro-pc', label: 'PRO RANKED PC' },
  { id: 'sim-racing', label: 'SIM RACING COCKPIT' },
  { id: 'ps5', label: 'PS5 PRO 4K LOUNGE' },
  { id: 'vr', label: 'VR MATRIX BOOTH' },
  { id: 'vip-lounge', label: 'VIP 5-MAN SUITE' },
];

export default function StationsShowcase() {
  const { stations, setSelectedStationForBooking, setIsBookingModalOpen } = useGamingCafe();
  const [selectedFilter, setSelectedFilter] = useState<StationCategory | 'all'>('all');

  const filteredStations = selectedFilter === 'all'
    ? stations
    : stations.filter((s) => s.category === selectedFilter);

  const handleBookStation = (station: GamingStation) => {
    setSelectedStationForBooking(station);
    setIsBookingModalOpen(true);
  };

  return (
    <section id="stations-all" className="px-4 md:px-8 max-w-7xl mx-auto py-16 border-t-2 border-[#09090B]">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-block px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] font-mono-code text-xs font-bold uppercase rounded shadow-brutal-xs mb-3">
            // LIVE STATION AVAILABILITY
          </div>
          <h2 className="font-dela text-3xl sm:text-5xl uppercase tracking-tighter text-[#09090B]">
            RIG DIRECTORY &amp; SPECS
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono-code font-bold">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] border border-[#09090B]" />
            <span>AVAILABLE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] border border-[#09090B]" />
            <span>OCCUPIED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] border border-[#09090B]" />
            <span>MAINTENANCE</span>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-8">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedFilter(cat.id)}
            className={`px-4 py-2 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase tracking-tight whitespace-nowrap transition-all cursor-pointer ${
              selectedFilter === cat.id
                ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs translate-x-[1px] translate-y-[1px]'
                : 'bg-[#F8F4E8] text-[#09090B] shadow-brutal-xs hover:bg-[#D2E823]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Stations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStations.map((station) => (
          <div
            key={station.id}
            className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] overflow-hidden flex flex-col justify-between transition-all duration-150 group hover:translate-x-[2px] hover:translate-y-[2px]"
            style={{ boxShadow: '6px 6px 0px 0px #09090B' }}
          >
            {/* Station Image with Status Badge */}
            <div className="relative h-52 w-full border-b-2 border-[#09090B] bg-[#09090B] overflow-hidden">
              <img
                src={station.image}
                alt={station.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 via-transparent to-transparent" />

              {/* Status Badge */}
              <div className="absolute top-3 left-3">
                {station.status === 'available' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#10B981] text-[#09090B] border-2 border-[#09090B] rounded-full font-mono-code text-[11px] font-bold shadow-brutal-xs">
                    <span className="w-2 h-2 rounded-full bg-[#09090B] animate-pulse" />
                    READY TO PLAY
                  </span>
                ) : station.status === 'occupied' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F59E0B] text-[#09090B] border-2 border-[#09090B] rounded-full font-mono-code text-[11px] font-bold shadow-brutal-xs">
                    <Clock className="w-3 h-3 text-[#09090B]" />
                    BUSY ({station.currentGamer || 'GAMER'})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EF4444] text-[#F8F4E8] border-2 border-[#09090B] rounded-full font-mono-code text-[11px] font-bold shadow-brutal-xs">
                    MAINTENANCE
                  </span>
                )}
              </div>

              {/* Hourly Price Tag */}
              <div className="absolute bottom-3 right-3 bg-[#09090B] text-[#D2E823] border-2 border-[#09090B] px-3 py-1 rounded-[8px] font-dela text-sm shadow-brutal-xs">
                ₹{station.hourlyRate} <span className="text-[10px] text-[#F8F4E8] font-space">/ HR</span>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-dela text-xl uppercase tracking-tight text-[#09090B] mb-3">
                  {station.name}
                </h3>

                {/* Specs Box */}
                <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[12px] p-3 mb-4 space-y-1.5 font-mono-code text-xs shadow-brutal-xs">
                  <div className="flex justify-between border-b border-[#09090B]/10 pb-1">
                    <span className="text-[#09090B]/60 font-bold">GPU:</span>
                    <span className="text-[#09090B] font-bold truncate max-w-[180px] text-right">
                      {station.specs.gpu}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#09090B]/10 pb-1">
                    <span className="text-[#09090B]/60 font-bold">DISPLAY:</span>
                    <span className="text-[#09090B] font-bold truncate max-w-[180px] text-right">
                      {station.specs.display}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#09090B]/10 pb-1">
                    <span className="text-[#09090B]/60 font-bold">CPU:</span>
                    <span className="text-[#09090B] font-bold truncate max-w-[180px] text-right">
                      {station.specs.cpu}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#09090B]/60 font-bold">GEAR:</span>
                    <span className="text-[#09090B] font-bold truncate max-w-[180px] text-right">
                      {station.specs.peripherals}
                    </span>
                  </div>
                </div>

                {/* Features Badges */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {station.features.map((f, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-[#D2E823]/30 border border-[#09090B] rounded text-[10px] font-mono-code font-bold text-[#09090B]"
                    >
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleBookStation(station)}
                className="w-full btn-brutal text-xs py-3 rounded-[10px] flex items-center justify-center gap-2 group-hover:bg-[#D2E823] group-hover:text-[#09090B] transition-colors"
              >
                <span>BOOK THIS RIG</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
