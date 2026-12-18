'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { FormButton } from './FormControls';
import { pickerPosition } from './picker-position';
import { dateLocale, formatShortDate } from '@/lib/format';
import { getCafeClock } from '@/lib/slots';
import { useLang, useT } from '@/context/LangContext';

interface CustomDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  className?: string;
  label?: string;
  disabled?: boolean;
}

const monthOf = (date: string) => new Date(`${date.slice(0, 7)}-01T00:00:00Z`);
const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const hindiWeekdays = ['र', 'सो', 'मं', 'बु', 'गु', 'शु', 'श'];
const squareControl = 'h-11 w-full rounded-md! border-0! px-0! py-0! text-sm! focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ink-black)';

export function CustomDatePicker({ value, onChange, min, className = '', label, disabled }: CustomDatePickerProps) {
  const t = useT();
  const { lang } = useLang();
  const locale = dateLocale();
  const fullDate = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const id = useId();
  const [month, setMonth] = useState<Date | null>(null);
  const [position, setPosition] = useState<CSSProperties>({});
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const open = month !== null && !disabled;

  useEffect(() => {
    if (!open) return;
    const reposition = () => {
      if (trigger.current) setPosition(pickerPosition(trigger.current, { fixedWidth: 344, height: 360 }));
    };
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !trigger.current?.contains(target)) setMonth(null);
    };
    const frame = requestAnimationFrame(() => {
      const day = menu.current?.querySelector<HTMLButtonElement>('[data-calendar-date][aria-pressed="true"]:not(:disabled)')
        ?? menu.current?.querySelector<HTMLButtonElement>('[data-calendar-date]:not(:disabled)');
      (day ?? menu.current)?.focus({ preventScroll: true });
    });
    const viewport = window.visualViewport;
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    viewport?.addEventListener('resize', reposition);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
      viewport?.removeEventListener('resize', reposition);
    };
  }, [open]);

  function close() {
    setMonth(null);
    trigger.current?.focus({ preventScroll: true });
  }

  function openCalendar() {
    const day = value && (!min || value >= min) ? value : min || getCafeClock().date;
    if (trigger.current) setPosition(pickerPosition(trigger.current, { fixedWidth: 344, height: 360 }));
    setMonth(monthOf(day));
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }

    const buttons = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    if (event.key === 'Tab' && ((event.shiftKey && document.activeElement === buttons[0]) || (!event.shiftKey && document.activeElement === buttons.at(-1)))) {
      close();
      return;
    }

    const shift = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const days = buttons.filter((button) => button.hasAttribute('data-calendar-date'));
    const current = days.indexOf(document.activeElement as HTMLButtonElement);
    if (shift && current >= 0) {
      event.preventDefault();
      days[Math.max(0, Math.min(current + shift, days.length - 1))]?.focus();
    }
  }

  const year = month?.getUTCFullYear() ?? 0;
  const monthIndex = month?.getUTCMonth() ?? 0;

  return (
    <div className={`min-w-0 ${className}`}>
      {label && <label id={`${id}-label`} htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>}
      <FormButton
        id={id}
        ref={trigger}
        variant="secondary"
        onClick={open ? close : openCalendar}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-calendar` : undefined}
        aria-labelledby={label ? `${id}-label ${id}-value` : undefined}
        className="w-full justify-between! rounded-lg! px-3! text-left text-sm! font-semibold! hover:bg-(--acid-lime)/20!"
      >
        <span id={`${id}-value`}>{value ? formatShortDate(value) : t('Choose a date')}</span>
        <CalendarDays size={16} className="shrink-0" aria-hidden="true" />
      </FormButton>

      {open && month && createPortal(
        <div id={`${id}-calendar`} ref={menu} tabIndex={-1} role="dialog" aria-label={t('Choose a date')} onKeyDown={handleKeys} style={position} className="overflow-y-auto overscroll-contain rounded-lg border-2 border-(--ink-black) bg-white pb-1 shadow-brutal">
          <div className="flex items-center justify-between gap-2 border-b border-(--ink-black)/15 px-2 py-1">
            <FormButton variant="ghost" size="sm" className="p-0!" aria-label={t('Previous month')} disabled={Boolean(min && month <= monthOf(min))} onClick={() => setMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))}><ChevronLeft size={17} aria-hidden="true" /></FormButton>
            <span aria-live="polite" className="text-sm font-bold">{monthTitle.format(month)}</span>
            <FormButton variant="ghost" size="sm" className="p-0!" aria-label={t('Next month')} onClick={() => setMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))}><ChevronRight size={17} aria-hidden="true" /></FormButton>
          </div>
          <div className="grid grid-cols-7 pt-1 text-center">
            {(lang === 'hi' ? hindiWeekdays : weekdays).map((day, index) => <span key={index} aria-hidden="true" className="py-1.5 text-xs font-semibold text-(--ink-black)/70">{day}</span>)}
            {Array.from({ length: month.getUTCDay() }, (_, index) => <span key={`empty-${index}`} />)}
            {Array.from({ length: new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate() }, (_, index) => {
              const day = new Date(Date.UTC(year, monthIndex, index + 1));
              const iso = day.toISOString().slice(0, 10);
              const selected = iso === value;
              return <FormButton key={iso} data-calendar-date={iso} variant="ghost" size="sm" disabled={Boolean(min && iso < min)} aria-label={fullDate.format(day)} aria-pressed={selected} onClick={() => { onChange(iso); close(); }} className={`${squareControl} ${selected ? 'bg-(--acid-lime)!' : ''}`}>{day.getUTCDate()}</FormButton>;
            })}
          </div>
        </div>, document.body,
      )}
    </div>
  );
}
