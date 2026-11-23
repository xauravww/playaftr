'use client';

import React, { useState } from 'react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import { X, Check, Copy, Printer, QrCode } from 'lucide-react';

export default function BookingTicketModal() {
  const { lastCreatedBooking, isTicketModalOpen, setIsTicketModalOpen } = useGamingCafe();
  const [copied, setCopied] = useState(false);

  if (!isTicketModalOpen || !lastCreatedBooking) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `PLAYAFTR GAMING PASS #${lastCreatedBooking.id} | STATION: ${lastCreatedBooking.stationName} | PIN: ${lastCreatedBooking.passPin} | DATE: ${lastCreatedBooking.date} (${lastCreatedBooking.timeSlot})`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#09090B]/80 backdrop-blur-md overflow-y-auto">
      <div
        className="relative w-full max-w-lg bg-[#F8F4E8] border-2 border-[#09090B] rounded-[20px] sm:rounded-[24px] p-5 sm:p-7 my-6 transition-all"
        style={{ boxShadow: '8px 8px 0px 0px #09090B' }}
      >
        {/* Close Button with min-h-[44px] */}
        <button
          onClick={() => setIsTicketModalOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-lg border-2 border-[#09090B] bg-[#F8F4E8] shadow-brutal-xs hover:bg-[#D2E823] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-[#09090B]" />
        </button>

        {/* Header Tag */}
        <div className="flex items-center gap-2 mb-3 pr-10">
          <span className="px-3 py-1 bg-[#10B981] text-[#09090B] border-2 border-[#09090B] font-dela text-xs uppercase rounded-full shadow-brutal-xs flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            BOOKING CONFIRMED
          </span>
        </div>

        {/* Ticket Title */}
        <h2 className="font-dela text-xl sm:text-2xl uppercase tracking-tighter text-[#09090B] mb-1">
          GAMING PASS
        </h2>
        <p className="font-space text-xs text-[#09090B]/70 font-bold mb-5">
          Show this pass at the desk or enter your PIN at your assigned station.
        </p>

        {/* The Ticket Boarding Pass Card */}
        <div className="bg-[#FFFFFF] border-2 border-[#09090B] rounded-[14px] p-4 sm:p-5 shadow-brutal relative overflow-hidden mb-5">
          {/* Top Ticket Bar */}
          <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-[#09090B] mb-3.5">
            <div>
              <span className="font-mono-code text-[10px] font-bold text-[#09090B]/60 uppercase block">
                BOOKING ID
              </span>
              <span className="font-dela text-lg sm:text-xl text-[#09090B] tracking-tight">
                #{lastCreatedBooking.id}
              </span>
            </div>
            <div className="text-right">
              <span className="font-mono-code text-[10px] font-bold text-[#09090B]/60 uppercase block">
                STATION PIN
              </span>
              <span className="font-mono-code text-lg sm:text-xl font-bold bg-[#D2E823] px-2.5 py-0.5 rounded border border-[#09090B] text-[#09090B]">
                {lastCreatedBooking.passPin}
              </span>
            </div>
          </div>

          {/* Gamer & Station Info */}
          <div className="grid grid-cols-2 gap-3 mb-3.5 font-mono-code text-xs">
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase text-[10px]">GAMER TAG</span>
              <span className="font-bold text-[#09090B]">{lastCreatedBooking.gamerTag}</span>
            </div>
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase text-[10px]">NAME</span>
              <span className="font-bold text-[#09090B] truncate block">{lastCreatedBooking.gamerName}</span>
            </div>
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase text-[10px]">DATE</span>
              <span className="font-bold text-[#09090B]">{lastCreatedBooking.date}</span>
            </div>
            <div>
              <span className="text-[#09090B]/60 font-bold block uppercase text-[10px]">TIME</span>
              <span className="font-bold text-[#09090B]">{lastCreatedBooking.timeSlot}</span>
            </div>
          </div>

          {/* Reserved Station */}
          <div className="bg-[#09090B] text-[#F8F4E8] rounded-[8px] p-2.5 mb-3.5">
            <span className="font-mono-code text-[10px] text-[#D2E823] font-bold uppercase block">
              ASSIGNED STATION
            </span>
            <span className="font-dela text-xs sm:text-sm text-[#F8F4E8] tracking-tight block">
              {lastCreatedBooking.stationName}
            </span>
          </div>

          {/* Food Items Ordered (if any) */}
          {lastCreatedBooking.foodItems && lastCreatedBooking.foodItems.length > 0 && (
            <div className="mb-3.5 pb-2.5 border-b border-[#09090B]/20 font-mono-code text-xs">
              <span className="text-[#09090B]/60 font-bold uppercase block mb-1 text-[10px]">
                FOOD &amp; DRINKS:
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
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="font-mono-code text-[10px] font-bold text-[#09090B]/60 uppercase block">
                AMOUNT TO PAY AT DESK
              </span>
              <span className="font-dela text-xl sm:text-2xl text-[#09090B]">
                ₹{lastCreatedBooking.totalAmount}
              </span>
              {lastCreatedBooking.discount > 0 && (
                <span className="font-mono-code text-[10px] font-bold text-[#10B981] block">
                  DISCOUNT APPLIED: -₹{lastCreatedBooking.discount}
                </span>
              )}
            </div>

            <div className="w-14 h-14 bg-[#09090B] p-1 rounded-[6px] flex items-center justify-center text-[#D2E823] shrink-0">
              <QrCode className="w-full h-full stroke-[1.8]" />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={handleCopy}
            className="flex-1 py-3 px-4 bg-[#F8F4E8] border-2 border-[#09090B] rounded-[10px] font-dela text-xs uppercase shadow-brutal-xs hover:bg-[#D2E823] transition-all flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                <span>COPIED TO CLIPBOARD</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#09090B]" />
                <span>COPY DETAILS</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 btn-brutal text-xs rounded-[10px] shadow-brutal-xs flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            <Printer className="w-4 h-4" />
            <span>PRINT / SAVE PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
