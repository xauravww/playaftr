'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { Plus, Check } from 'lucide-react';

export default function FoodSection() {
  const { foodMenu, setIsBookingModalOpen } = useGamingCafe();
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleAdd = (id: string) => {
    setAddedId(id);
    setTimeout(() => {
      setAddedId(null);
      setIsBookingModalOpen(true);
    }, 200);
  };

  return (
    <section id="menu" className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto py-14 border-t-2 border-[#09090B]">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-3">
        <div>
          <h2 className="font-dela text-2xl sm:text-4xl uppercase tracking-tight text-[#09090B]">
            Cafe menu
          </h2>
          <p className="font-space text-sm sm:text-base text-[#09090B]/80 max-w-lg mt-1">
            Order from your station and staff brings it directly to your desk.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {foodMenu.slice(0, 4).map((item) => (
          <div
            key={item.id}
            className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 flex flex-col justify-between shadow-brutal hover:translate-x-[1px] hover:translate-y-[1px] transition-transform"
          >
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-dela text-base text-[#09090B]">₹{item.price}</span>
                <span className="font-mono-code text-[10px] bg-[#D2E823] px-2 py-0.5 rounded border border-[#09090B] font-bold">
                  {item.tag}
                </span>
              </div>
              <h3 className="font-dela text-sm sm:text-base uppercase text-[#09090B] mb-1">
                {item.name}
              </h3>
              <p className="font-space text-xs text-[#09090B]/70 mb-4">
                {item.description}
              </p>
            </div>

            <button
              onClick={() => handleAdd(item.id)}
              className="w-full btn-brutal text-xs py-2 rounded-[8px] flex items-center justify-center gap-1 min-h-[44px]"
            >
              {addedId === item.id ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to booking</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
