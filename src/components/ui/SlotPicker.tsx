'use client';

import { CustomSelect } from '@/components/ui/CustomSelect';
import { formatDuration, type AvailableSlot } from '@/lib/slots';

interface SlotPickerProps {
  slots: AvailableSlot[];
  startTime: string;
  onStartTimeChange: (time: string) => void;
  durationHours: number;
  onDurationChange: (hours: number) => void;
  startPlaceholder?: string;
  disabled?: boolean;
}

export function SlotPicker({ slots, startTime, onStartTimeChange, durationHours, onDurationChange, startPlaceholder, disabled }: SlotPickerProps) {
  const slot = slots.find((option) => option.time === startTime);
  const durationOptions = slot ? Array.from({ length: slot.maxDurationHours * 2 }, (_, index) => {
    const hours = (index + 1) / 2;
    return { value: String(hours), label: formatDuration(hours) };
  }) : [];

  function changeStart(time: string) {
    const next = slots.find((item) => item.time === time);
    if (!next) return;
    onStartTimeChange(time);
    onDurationChange(Math.min(durationHours || 1, next.maxDurationHours));
  }

  return (
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      <CustomSelect
        label="Start time"
        value={slot?.time ?? ''}
        onChange={changeStart}
        searchable
        searchPlaceholder="Search start times"
        placeholder={startPlaceholder ?? 'Choose a time'}
        disabled={disabled || !slots.length}
        options={slots.map(({ time }) => ({ value: time, label: time }))}
      />
      <CustomSelect
        label="Duration"
        value={slot && durationHours <= slot.maxDurationHours ? String(durationHours) : ''}
        onChange={(value) => onDurationChange(Number(value))}
        placeholder={slot ? 'Choose a duration' : 'Choose a time first'}
        disabled={disabled || !slot}
        options={durationOptions}
      />
    </div>
  );
}
