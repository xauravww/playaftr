'use client';

import { useState } from 'react';
import { ArrowLeft, CircleCheck } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import type { Booking } from '@/types';
import { BookingForm } from '@/components/booking/BookingForm';
import { AuthGate } from '@/components/ui/AuthGate';
import { FormButton, formPanelClass } from '@/components/ui/FormControls';
import { useT } from '@/context/LangContext';

export default function BookingModal() {
  const t = useT();
  const { isBookingModalOpen, setIsBookingModalOpen } = useGamingCafe();
  const [submitting, setSubmitting] = useState(false);
  if (!isBookingModalOpen) return null;

  return (
    <div data-booking-workspace className="fixed inset-0 z-50 overflow-y-auto bg-(--bg-paper)">
      <div className="sticky top-0 z-10 border-b border-(--ink-black)/20 bg-(--bg-paper)">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center px-4 sm:px-8">
          <FormButton variant="ghost" size="sm" onClick={() => setIsBookingModalOpen(false)} disabled={submitting} className="-ml-2 px-2!">
            <ArrowLeft size={17} aria-hidden="true" /> {t('Back to home')}
          </FormButton>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <h2 className="font-dela text-3xl leading-tight sm:text-4xl">{t('Book a gaming slot')}</h2>
        <p className="mt-1.5 text-sm text-(--ink-black)/75 sm:text-base">{t('Choose a station and time. Pay at the café when you arrive.')}</p>
        <div className="mt-6"><BookingGate onSaving={setSubmitting} onBooked={() => setIsBookingModalOpen(false)} /></div>
      </div>
    </div>
  );
}

export function BookingPanel() {
  const t = useT();
  const { setIsTicketModalOpen } = useGamingCafe();
  const [booked, setBooked] = useState<Booking | null>(null);

  if (booked) {
    return (
      <section aria-labelledby="reservation-complete" className={`${formPanelClass} max-w-xl space-y-3 p-5 sm:p-6`}>
        <h2 id="reservation-complete" className="flex items-center gap-2 text-xl font-bold"><CircleCheck size={22} className="shrink-0 text-(--status-ready-ink)" aria-hidden="true" /> {t('Booking confirmed')}</h2>
        <p className="text-sm text-(--ink-black)/75">{t(`Your reservation for ${booked.stationName} is saved. Show your gaming pass when you arrive.`, `${t(booked.stationName)} का आपका आरक्षण सेव हो गया है। आने पर अपना गेमिंग पास दिखाएँ।`)}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <FormButton onClick={() => setIsTicketModalOpen(true)}>{t('View gaming pass')}</FormButton>
          <FormButton variant="secondary" onClick={() => setBooked(null)}>{t('Book another slot')}</FormButton>
        </div>
      </section>
    );
  }

  return <BookingGate onBooked={setBooked} />;
}

function BookingGate({ onSaving, onBooked }: { onSaving?: (saving: boolean) => void; onBooked: (booking: Booking) => void }) {
  return <AuthGate compact>{(user) => <BookingForm user={user} onSaving={onSaving} onBooked={onBooked} />}</AuthGate>;
}
