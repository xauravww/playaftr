'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { X, Check, Copy, Printer, QrCode, Gamepad2, Sparkles, ShieldCheck } from 'lucide-react';

export default function BookingTicketModal() {
  const { lastCreatedBooking, isTicketModalOpen, setIsTicketModalOpen } = useGamingCafe();
  const [copied, setCopied] = useState(false);

  if (!isTicketModalOpen || !lastCreatedBooking) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `PLAYAFTR GAMING PASS #${lastCreatedBooking.id} | RIG: ${lastCreatedBooking.stationName} | PIN: ${lastCreatedBooking.passPin} | TIME: ${lastCreatedBooking.date} (${lastCreatedBooking.timeSlot})`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09090B]/80 backdrop-blur-md overflow-y-auto">
      <div
        className="relative w-full max-w-lg bg-[#F8F4E8] border-2 border-[#09090B] rounded-[24px] p-6 sm:p-8 my-8 transition-all"
        style={{ boxShadow: '12px 12px 0px 0px #09090B' }}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsTicketModalOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-lg border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] transition-colors"
          aria-label="Close ticket modal"
        >
          <X className="w-5 h-5 text-[#09090B]" />
        </button>

        {/* Header Tag */}
        <div className="flex items-center gap-2 mb-4">
          <span className="px-3 py-1 bg-[#10B981] text-[#09090B] border-2 border-[#09090B] font-dela text-xs uppercase rounded-full shadow-brutal-xs flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            BOOKING CONFIRMED &amp; RIG RESERVED
          </span>
        </div>

        {/* Ticket Title */}
        <h2 className="font-dela text-2xl sm:text-3xl uppercase tracking-tighter text-[#09090B] mb-1">
          OFFICIAL GAMING PASS
        </h2>
        <p className="font-space text-xs text-[#09090B]/70 font-bold mb-6">
          Show this digital pass at the front counter or enter your PIN at the rig terminal.
        </p>

        {/* The Ticket Boarding Pass Card */}
        <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[16px] p-5 shadow-brutal relative overflow-hidden mb-6">
          {/* Top Ticket Bar */}
          <div className="flex items-center justify-between pb-4 border-b-2 border-dashed border-[#09090B] mb-4">
            <div>
              <span className="font-mono-code text-[11px] font-bold text-[#09090B]/60 uppercase block">
                BOOKING ID
              </span>
              <span className="font-dela text-xl text-[#09090B] tracking-tight">
                #{lastCreatedBooking.id}
              </span>
            </div>
            <div className="text-right">
              <span className="font-mono-code text-[11px] font-bold text-[#09090B]/60 uppercase block">
                STATION PIN
              </span>
              <span className="font-mono-code text-xl font-bold bg-[#D2E823] px-2.5 py-0.5 rounded border border-[#09090B] text-[#09090B]">
                {lastCreatedBooking.passPin}
              </span>
            </div>
          </div>

          {/* Gamer & Station Info */}
          <div className="grid grid-cols-2 gap-4 mb-4 font-mono-code text-xs">
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase">GAMER TAG</span>
              <span className="font-bold text-[#09090B] text-sm">{lastCreatedBooking.gamerTag}</span>
            </div>
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase">NAME</span>
              <span className="font-bold text-[#09090B] text-sm truncate block">{lastCreatedBooking.gamerName}</span>
            </div>
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase">DATE</span>
              <span className="font-bold text-[#09090B]">{lastCreatedBooking.date}</span>
            </div>
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase">TIME SLOT</span>
              <span className="font-bold text-[#09090B]">{lastCreatedBooking.timeSlot} ({lastCreatedBooking.durationHours}H)</span>
            </div>
          </div>

          {/* Reserved Station */}
          <div className="bg-[#09090B] text-[#F8F4E8] rounded-[10px] p-3 mb-4">
            <span className="font-mono-code text-[10px] text-[#D2E823] font-bold uppercase block">
              ASSIGNED HARDWARE RIG
            </span>
            <span className="font-dela text-sm text-[#F8F4E8] tracking-tight block">
              {lastCreatedBooking.stationName}
            </span>
          </div>

          {/* Food Items Ordered (if any) */}
          {lastCreatedBooking.foodItems && lastCreatedBooking.foodItems.length > 0 && (
            <div className="mb-4 pb-3 border-b border-[#09090B]/20 font-mono-code text-xs">
              <span className="text-[#09090B]/60 font-bold uppercase block mb-1">
                PRE-ORDERED FUEL &amp; MUNCHIES:
              </span>
              {lastCreatedBooking.foodItems.map((item, idx) => (
                <div key={idx} className="flex justify-between py-0.5 text-[#09090B]">
                  <span>• {item.name} (x{item.quantity})</span>
                  <span className="font-bold">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
          )}

          {/* Total & QR Code Placeholder */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <span className="font-mono-code text-[11px] font-bold text-[#09090B]/60 uppercase block">
                TOTAL AMOUNT
              </span>
              <span className="font-dela text-2xl text-[#09090B]">
                ₹{lastCreatedBooking.totalAmount}
              </span>
              {lastCreatedBooking.discount > 0 && (
                <span className="font-mono-code text-[10px] font-bold text-[#10B981] block">
                  PROMO SAVINGS: -₹{lastCreatedBooking.discount}
                </span>
              )}
            </div>

            {/* Simulated Cyberpunk QR Code */}
            <div className="w-16 h-16 bg-[#09090B] p-1.5 rounded-[8px] flex items-center justify-center text-[#D2E823]">
              <QrCode className="w-full h-full stroke-[1.8]" />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleCopy}
            className="flex-1 py-3 px-4 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[10px] font-dela text-xs uppercase shadow-brutal-xs hover:bg-[#D2E823] transition-all flex items-center justify-center gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                <span>COPIED TO CLIPBOARD!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#09090B]" />
                <span>COPY PASS DETAILS</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 btn-brutal text-xs rounded-[10px] shadow-brutal-xs flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>PRINT / SAVE PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
