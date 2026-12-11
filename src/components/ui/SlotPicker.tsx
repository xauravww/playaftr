'use client';

import React from 'react';
import { Clock, Minus, Plus } from 'lucide-react';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  TIME_SLOTS,
  CLOSE_MINUTES,
  parseTimeToMinutes,
  formatTimeRange,
  getBookingRange,
  rangesOverlap,
} from '@/lib/slots';

export interface BookedRange {
  timeSlot: string;
  durationHours: number;
}

interface SlotPickerProps {
  startTime: string;
  onStartTimeChange: (time: string) => void;
  durationHours: number;
  onDurationChange: (hours: number) => void;
  bookedRanges?: BookedRange[];
}

const QUICK_DURATIONS = [0.5, 1, 1.5, 2, 3, 4];

export function SlotPicker({
  startTime,
  onStartTimeChange,
  durationHours,
  onDurationChange,
  bookedRanges = [],
}: SlotPickerProps) {
  const occupied = bookedRanges
    .map((b) => getBookingRange(b.timeSlot, b.durationHours))
    .filter((r): r is { start: number; end: number } => r !== null);

  const freeSlots = TIME_SLOTS.filter((slot) => {
    const start = parseTimeToMinutes(slot);
    if (start === null) return false;
    const minWindow = { start, end: start + 30 };
    return !occupied.some((occ) => rangesOverlap(minWindow, occ));
  });

  const getMaxDurationForStart = (startMins: number) => {
    const nextBooked = occupied
      .filter((occ) => occ.start > startMins)
      .sort((a, b) => a.start - b.start)[0];
    const limitMins = nextBooked ? Math.min(CLOSE_MINUTES, nextBooked.start) : CLOSE_MINUTES;
    return Math.max(0.5, Math.floor((limitMins - startMins) / 30) / 2);
  };

  const startMins = parseTimeToMinutes(startTime) ?? 10 * 60 + 30;
  const maxDurationHours = getMaxDurationForStart(startMins);

  const handleStartChange = (nextStart: string) => {
    onStartTimeChange(nextStart);
    const nextStartMins = parseTimeToMinutes(nextStart);
    if (nextStartMins !== null) {
      const nextMax = getMaxDurationForStart(nextStartMins);
      if (durationHours > nextMax) {
        onDurationChange(nextMax);
      }
    }
  };

  const stepDuration = (delta: number) => {
    const next = Math.round((durationHours + delta) * 2) / 2;
    if (next >= 0.5 && next <= maxDurationHours) {
      onDurationChange(next);
    }
  };

  return (
    <div className="bg-[#F8F4E8] border-2 border-[#09090B] rounded-[12px] p-3 sm:p-4 space-y-3 shadow-brutal-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-dela text-xs uppercase text-[#09090B] flex items-center gap-1.5">
          <Clock className="w-4 h-4" />
          <span>TIME &amp; DURATION</span>
        </span>
        <span className="px-2.5 py-1 bg-[#D2E823] border-2 border-[#09090B] rounded-full font-mono-code text-[11px] font-bold text-[#09090B]">
          {formatTimeRange(startTime, durationHours)} ({durationHours}h)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/70 block mb-1">
            START TIME
          </label>
          <CustomSelect
            value={startTime}
            onChange={handleStartChange}
            searchable
            placeholder={freeSlots.length === 0 ? 'No free slots' : 'Select start time'}
            disabled={freeSlots.length === 0}
            options={freeSlots.map((slot) => ({ value: slot, label: slot }))}
          />
        </div>

        <div>
          <label className="font-mono-code text-[11px] font-bold uppercase text-[#09090B]/70 block mb-1">
            DURATION (0.5H STEPS)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepDuration(-0.5)}
              disabled={durationHours <= 0.5}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center border-2 border-[#09090B] bg-white hover:bg-[#D2E823] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Decrease 30 minutes"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="flex-1 min-h-[44px] flex items-center justify-center border-2 border-[#09090B] bg-white font-mono-code text-sm font-bold text-[#09090B]">
              {durationHours} {durationHours === 1 ? 'hr' : 'hrs'}
            </div>
            <button
              type="button"
              onClick={() => stepDuration(0.5)}
              disabled={durationHours >= maxDurationHours}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center border-2 border-[#09090B] bg-white hover:bg-[#D2E823] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              aria-label="Increase 30 minutes"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_DURATIONS.filter((h) => h <= maxDurationHours).map((h) => (
          <button
            key={h}
            type="button"
            onClick={() => onDurationChange(h)}
            className={`px-2.5 py-1.5 text-xs font-mono-code font-bold border-2 border-[#09090B] transition-colors ${
              durationHours === h
                ? 'bg-[#D2E823] text-[#09090B]'
                : 'bg-white text-[#09090B] hover:bg-[#D2E823]/30'
            }`}
          >
            {h}h
          </button>
        ))}
      </div>
    </div>
  );
}
