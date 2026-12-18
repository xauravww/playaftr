// Shared slot constants & 30-minute continuous range helpers (safe for client & server).

export const OPEN_MINUTES = 10 * 60 + 30; // 10:30 AM
export const CLOSE_MINUTES = 23 * 60 + 30; // 11:30 PM

const cafeClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function getCafeClock(now = new Date()) {
  const parts = Object.fromEntries(cafeClock.formatToParts(now).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function formatMinutesToTime(totalMinutes: number): string {
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

export function parseTimeToMinutes(timeStr: string): number | null {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const mins = Number(match[2]);
  const period = match[3].toUpperCase();
  if (hours < 1 || hours > 12 || mins < 0 || mins > 59) return null;
  if (period === 'AM' && hours === 12) hours = 0;
  if (period === 'PM' && hours !== 12) hours += 12;
  return hours * 60 + mins;
}

// All 30-minute start times from 10:30 AM to 11:00 PM
export const TIME_SLOTS: string[] = Array.from(
  { length: (CLOSE_MINUTES - OPEN_MINUTES) / 30 },
  (_, i) => formatMinutesToTime(OPEN_MINUTES + i * 30),
);

export const DURATION_OPTIONS: number[] = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6];

export function formatTimeRange(startTime: string, durationHours: number): string {
  const start = parseTimeToMinutes(startTime);
  if (start === null) return startTime;
  const end = Math.min(CLOSE_MINUTES, start + Math.round(durationHours * 60));
  return `${formatMinutesToTime(start)} - ${formatMinutesToTime(end)}`;
}

export function getBookingRange(timeSlot: string, durationHours: number): { start: number; end: number } | null {
  // Support both "10:30 AM" and legacy "10:30 AM - 12:00 PM"
  const parts = timeSlot.split('-').map((s) => s.trim());
  const start = parseTimeToMinutes(parts[0]);
  if (start === null) return null;
  if (parts[1]) {
    const end = parseTimeToMinutes(parts[1]);
    if (end !== null && end > start) return { start, end };
  }
  return { start, end: start + Math.round(durationHours * 60) };
}

export function rangesOverlap(
  a: { start: number; end: number },
  b: { start: number; end: number },
): boolean {
  return a.start < b.end && b.start < a.end;
}

export interface BookedRange {
  timeSlot: string;
  durationHours: number;
}

export interface AvailableSlot {
  time: string;
  maxDurationHours: number;
}

export function getAvailableSlots(bookings: BookedRange[], earliest = OPEN_MINUTES): AvailableSlot[] {
  const ranges = bookings.flatMap(({ timeSlot, durationHours }) => {
    const range = getBookingRange(timeSlot, durationHours);
    return range ? [range] : [];
  });

  return TIME_SLOTS.flatMap((time) => {
    const start = parseTimeToMinutes(time);
    if (start === null || start < earliest || ranges.some((range) => range.start <= start && start < range.end)) return [];
    const end = ranges.reduce((limit, range) => range.start > start ? Math.min(range.start, limit) : limit, CLOSE_MINUTES);
    const maxDurationHours = Math.floor((end - start) / 30) / 2;
    return maxDurationHours > 0 ? [{ time, maxDurationHours }] : [];
  });
}

export function formatDuration(hours: number, lang: 'en' | 'hi' = 'en') {
  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  const minuteText = lang === 'hi' ? 'मिनट' : minutes === 1 ? 'minute' : 'minutes';
  if (!whole) return `${minutes} ${minuteText}`;
  const hourText = lang === 'hi' ? 'घंटा' : whole === 1 ? 'hour' : 'hours';
  return `${whole} ${hourText}${minutes ? ` ${minutes} ${minuteText}` : ''}`;
}

export const SPAM_MAX_PER_DAY = 3;
