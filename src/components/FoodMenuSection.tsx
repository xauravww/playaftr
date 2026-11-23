'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Utensils, Zap, Plus, Check } from 'lucide-react';

export default function FoodMenuSection() {
  const { foodMenu, setIsBookingModalOpen } = useGamingCafe();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'drinks' | 'burgers' | 'bites'>('all');
  const [orderedItems, setOrderedItems] = useState<Record<string, boolean>>({});

  const filteredMenu = selectedFilter === 'all'
    ? foodMenu
    : foodMenu.filter((f) => f.category === selectedFilter);

  const handleQuickAdd = (itemId: string) => {
    setOrderedItems((prev) => ({ ...prev, [itemId]: true }));
    setTimeout(() => {
      setOrderedItems((prev) => ({ ...prev, [itemId]: false }));
      setIsBookingModalOpen(true);
    }, 400);
  };

  return (
    <section id="food" className="px-4 md:px-8 max-w-7xl mx-auto py-16 border-t-2 border-[#09090B]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-3">
            <Utensils className="w-3.5 h-3.5" />
            <span>CAFE FUEL &amp; ENERGY BAR</span>
          </div>
          <h2 className="font-dela text-3xl sm:text-5xl uppercase tracking-tighter text-[#09090B]">
            GAMER FUEL &amp; MUNCHIES
          </h2>
        </div>
        <p className="font-space font-medium text-sm md:text-base text-[#09090B]/80 max-w-md">
          Hot gourmet burgers, loaded cheesy nachos, artisanal nitro cold brew, and ice-cold energy cans delivered right to your battle station.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-8">
        {(
          [
            { id: 'all', label: 'ALL FUEL' },
            { id: 'drinks', label: 'ENERGY & COLD BREW' },
            { id: 'burgers', label: 'SMASH BURGERS' },
            { id: 'bites', label: 'CRUNCHY NACHOS & FRIES' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedFilter(tab.id)}
            className={`px-4 py-2 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase tracking-tight transition-all cursor-pointer ${
              selectedFilter === tab.id
                ? 'bg-[#09090B] text-[#D2E823] shadow-brutal-xs'
                : 'bg-[#F8F4E8] text-[#09090B] shadow-brutal-xs hover:bg-[#D2E823]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Food Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredMenu.map((item) => (
          <div
            key={item.id}
            className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[16px] p-5 flex flex-col justify-between transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px]"
            style={{ boxShadow: '6px 6px 0px 0px #09090B' }}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2 py-0.5 bg-[#D2E823] text-[#09090B] border border-[#09090B] font-mono-code text-[10px] font-bold rounded uppercase">
                  {item.tag}
                </span>
                <span className="font-dela text-lg text-[#09090B]">
                  ₹{item.price}
                </span>
              </div>

              <h3 className="font-dela text-xl uppercase tracking-tight text-[#09090B] mb-2 leading-tight">
                {item.name}
              </h3>
              <p className="font-space text-xs text-[#09090B]/75 font-medium mb-6">
                {item.description}
              </p>
            </div>

            <button
              onClick={() => handleQuickAdd(item.id)}
              className="w-full btn-brutal text-xs py-2.5 rounded-[8px] flex items-center justify-center gap-1.5 shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B]"
            >
              {orderedItems[item.id] ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>ADDED TO BOOKING</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>ADD TO RIG ORDER</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
