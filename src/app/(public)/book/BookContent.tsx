'use client';

import { BookingPanel } from '@/components/BookingModal';
import BookingTicketModal from '@/components/BookingTicketModal';
import { publicContainer } from '@/components/public/PublicUI';
import { useT } from '@/context/LangContext';

export default function BookContent() {
  const t = useT();
  return (
    <>
      <section className={`${publicContainer} flex flex-1 items-center justify-center py-8 sm:py-10`} aria-labelledby="book-page-title">
        <h1 id="book-page-title" className="sr-only">{t('Book a gaming slot')}</h1>
        <div className="w-full flex justify-center">
          <BookingPanel />
        </div>
      </section>
      <BookingTicketModal />
    </>
  );
}
