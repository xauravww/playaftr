import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { BookingPanel } from '@/components/BookingModal';
import BookingTicketModal from '@/components/BookingTicketModal';

export const metadata: Metadata = {
  title: 'Book a gaming slot | PlayAftr',
  description: 'Reserve a gaming PC, PS5 pod, or racing simulator at PlayAftr in Gurgaon. Pay at the café when you arrive.',
};

export default function BookPage() {
  return (
    <main className="flex min-h-dvh flex-col bg-(--bg-paper) text-(--ink-black)">
      <Navbar />
      <section aria-labelledby="booking-title" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
        <h1 id="booking-title" className="font-dela text-3xl leading-tight tracking-tight sm:text-4xl">Book a gaming slot</h1>
        <p className="mt-2 text-sm text-(--ink-black)/75 sm:text-base">Pick a station and time, then pay at the café when you arrive.</p>
        <div className="mt-6">
          <BookingPanel />
        </div>
      </section>
      <Footer />
      <BookingTicketModal />
    </main>
  );
}
