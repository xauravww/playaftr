'use client';

import React from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { GamingStation } from '@/types';
import { ArrowRight, Check } from 'lucide-react';

export default function StationsSection() {
  const { stations, setSelectedStationForBooking, setIsBookingModalOpen } = useGamingCafe();

  const handleBook = (station: GamingStation) => {
    setSelectedStationForBooking(station);
    setIsBookingModalOpen(true);
  };

  return (
    <section id="stations" className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-14 border-t-2 border-[#09090B]">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-3">
        <div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tight text-[#09090B]">
            Stations and prices
          </h2>
          <p className="font-space text-sm sm:text-base text-[#09090B]/80 max-w-lg mt-1">
            Five setups for PC, console, and racing. Pay by the hour or take an eight-hour night pass.
          </p>
        </div>

        {/* Night Pass Callout Pill */}
        <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[10px] p-3 shadow-brutal-xs flex items-center justify-between gap-4 self-start md:self-auto">
          <div>
            <span className="font-dela text-xs uppercase block text-[#09090B]">Night pass : ₹599</span>
            <span className="font-mono-code text-[11px] text-[#09090B]/80 block">8 hours (10 PM to 6 AM), 1 drink included</span>
          </div>
          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="btn-brutal text-xs py-1.5 px-3 rounded-[6px] min-h-[36px]"
          >
            Book night pass
          </button>
        </div>
      </div>

      {/* Grid of Stations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {stations.slice(0, 6).map((station) => (
          <div
            key={station.id}
            className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] overflow-hidden flex flex-col justify-between shadow-brutal hover:translate-x-[2px] hover:translate-y-[2px] transition-transform"
          >
            {/* Image */}
            <div className="relative h-44 w-full border-b-2 border-[#09090B] bg-[#09090B]">
              <img
                src={station.image}
                alt={station.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 right-2.5 bg-[#09090B] text-[#D2E823] border border-[#09090B] px-2 py-0.5 rounded font-dela text-xs shadow-brutal-xs">
                ₹{station.hourlyRate} / hr
              </div>
            </div>

            {/* Content */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-dela text-base sm:text-lg uppercase text-[#09090B] mb-2 truncate">
                  {station.name}
                </h3>

                {/* Specs */}
                <div className="bg-[#F8F4E8] rounded-[8px] p-2.5 border border-[#09090B]/20 font-mono-code text-xs space-y-1 mb-3">
                  <div className="flex justify-between">
                    <span className="text-[#09090B]/60 font-bold">Graphics</span>
                    <span className="font-bold text-[#09090B] truncate max-w-[170px] text-right">{station.specs.gpu}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#09090B]/60 font-bold">Monitor</span>
                    <span className="font-bold text-[#09090B] truncate max-w-[170px] text-right">{station.specs.display}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#09090B]/60 font-bold">Gear</span>
                    <span className="font-bold text-[#09090B] truncate max-w-[170px] text-right">{station.specs.peripherals}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleBook(station)}
                className="w-full btn-brutal text-xs py-2.5 rounded-[8px] flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <span>Book this station</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
