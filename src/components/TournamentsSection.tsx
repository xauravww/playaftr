'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Calendar, Clock, Users, ArrowUpRight, Check } from 'lucide-react';

export default function TournamentsSection() {
  const { tournaments } = useGamingCafe();
  const [registeredTourney, setRegisteredTourney] = useState<string | null>(null);

  const handleRegister = (tourneyId: string) => {
    setRegisteredTourney(tourneyId);
    setTimeout(() => {
      alert('Squad registered! Admin confirmation will be sent to your Discord / WhatsApp.');
    }, 100);
  };

  return (
    <section id="tournaments" className="px-3 sm:px-6 md:px-8 max-w-7xl mx-auto py-12 md:py-16 border-t-2 border-[#09090B] overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FF3366] text-[#F8F4E8] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            CASH PRIZES OVER ₹1,35,000
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            WEEKEND TOURNAMENTS
          </h2>
        </div>
        <p className="font-space font-medium text-xs sm:text-sm md:text-base text-[#09090B]/80 max-w-md">
          Community matches played on zero-lag LAN servers. Spectate on the big screens or play with your team.
        </p>
      </div>

      {/* Tournaments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
        {tournaments.map((tourney) => {
          const percentFilled = Math.round((tourney.registeredSlots / tourney.maxSlots) * 100);
          const isFull = tourney.registeredSlots >= tourney.maxSlots;

          return (
            <div
              key={tourney.id}
              className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[18px] p-5 sm:p-6 flex flex-col justify-between transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal"
            >
              <div>
                {/* Header Tag */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 bg-[#09090B] text-[#D2E823] border border-[#09090B] font-mono-code text-[11px] font-bold rounded uppercase">
                    {tourney.badge}
                  </span>
                  <span className="font-mono-code text-xs font-bold text-[#09090B]">
                    {tourney.entryFee}
                  </span>
                </div>

                <h3 className="font-dela text-xl uppercase tracking-tight text-[#09090B] mb-2 leading-tight">
                  {tourney.title}
                </h3>

                <div className="bg-[#D2E823] border-2 border-[#09090B] rounded-[10px] p-3 my-3.5 shadow-brutal-xs flex items-center justify-between">
                  <span className="font-mono-code text-xs font-bold text-[#09090B] uppercase">CASH PRIZE</span>
                  <span className="font-dela text-lg text-[#09090B] tracking-tight">{tourney.prizePool}</span>
                </div>

                <div className="space-y-1.5 text-xs font-mono-code text-[#09090B]/80 mb-5">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#09090B]" />
                    <span>{tourney.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#09090B]" />
                    <span>{tourney.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-[#09090B]" />
                    <span>{tourney.format}</span>
                  </div>
                </div>
              </div>

              <div>
                {/* Slots Progress Bar */}
                <div className="mb-3.5">
                  <div className="flex justify-between text-xs font-mono-code font-bold mb-1">
                    <span>TEAMS REGISTERED</span>
                    <span>
                      {tourney.registeredSlots}/{tourney.maxSlots} SLOTS
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#FFFFFF] border-2 border-[#09090B] rounded-full overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFull ? 'bg-[#FF3366]' : 'bg-[#09090B]'
                      }`}
                      style={{ width: `${percentFilled}%` }}
                    />
                  </div>
                </div>

                {/* Register Action with min-h-[44px] */}
                <button
                  disabled={isFull || registeredTourney === tourney.id}
                  onClick={() => handleRegister(tourney.id)}
                  className={`w-full py-3 rounded-[10px] border-2 border-[#09090B] font-dela text-xs uppercase flex items-center justify-center gap-2 transition-all min-h-[44px] ${
                    isFull
                      ? 'bg-[#09090B]/10 text-[#09090B]/40 cursor-not-allowed border-[#09090B]/40'
                      : registeredTourney === tourney.id
                      ? 'bg-[#10B981] text-[#09090B]'
                      : 'btn-brutal hover:bg-[#D2E823] hover:text-[#09090B]'
                  }`}
                >
                  {isFull ? (
                    <span>SLOTS FULL</span>
                  ) : registeredTourney === tourney.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>TEAM REGISTERED</span>
                    </>
                  ) : (
                    <>
                      <span>REGISTER TEAM</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
