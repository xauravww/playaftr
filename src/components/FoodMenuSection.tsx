'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Utensils, Plus, Check } from 'lucide-react';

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
    }, 300);
  };

  return (
    <section id="food" className="px-3 sm:px-6 md:px-8 max-w-7xl mx-auto py-12 md:py-16 border-t-2 border-[#09090B] overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-10 gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#D2E823] text-[#09090B] border-2 border-[#09090B] rounded-full text-xs font-dela uppercase shadow-brutal-xs mb-2">
            <Utensils className="w-3.5 h-3.5" />
            <span>CAFE AND SNACK BAR</span>
          </div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tighter text-[#09090B]">
            FOOD AND DRINKS
          </h2>
        </div>
        <p className="font-space font-medium text-xs sm:text-sm md:text-base text-[#09090B]/80 max-w-md">
          Hot burgers, loaded cheese nachos, cold coffee, and chilled energy drinks served right to your gaming desk.
        </p>
      </div>

      {/* Filter Tabs with min-h-[44px] */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-6">
        {(
          [
            { id: 'all', label: 'ALL ITEMS' },
            { id: 'drinks', label: 'ENERGY & COLD COFFEE' },
            { id: 'burgers', label: 'BURGERS' },
            { id: 'bites', label: 'NACHOS & FRIES' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedFilter(tab.id)}
            className={`px-3.5 py-2 rounded-[8px] border-2 border-[#09090B] font-dela text-xs uppercase tracking-tight transition-all cursor-pointer min-h-[44px] flex items-center whitespace-nowrap ${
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {filteredMenu.map((item) => (
          <div
            key={item.id}
            className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[16px] p-4 sm:p-5 flex flex-col justify-between transition-all duration-150 hover:translate-x-[2px] hover:translate-y-[2px] shadow-brutal"
          >
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="px-2 py-0.5 bg-[#D2E823] text-[#09090B] border border-[#09090B] font-mono-code text-[10px] font-bold rounded uppercase">
                  {item.tag}
                </span>
                <span className="font-dela text-base sm:text-lg text-[#09090B]">
                  ₹{item.price}
                </span>
              </div>

              <h3 className="font-dela text-base sm:text-lg uppercase tracking-tight text-[#09090B] mb-1.5 leading-tight">
                {item.name}
              </h3>
              <p className="font-space text-xs text-[#09090B]/75 font-medium mb-5">
                {item.description}
              </p>
            </div>

            <button
              onClick={() => handleQuickAdd(item.id)}
              className="w-full btn-brutal text-xs py-2.5 rounded-[8px] flex items-center justify-center gap-1.5 shadow-brutal-xs hover:bg-[#D2E823] hover:text-[#09090B] min-h-[44px]"
            >
              {orderedItems[item.id] ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>ADDED</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>ADD TO BOOKING</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
