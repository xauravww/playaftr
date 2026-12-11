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
    <main data-booking-workspace className="flex min-h-dvh flex-col bg-(--bg-paper) text-(--ink-black)">
      <Navbar />
      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
        <div className="w-full flex justify-center">
          <BookingPanel />
        </div>
      </section>
      <Footer />
      <BookingTicketModal />
    </main>
  );
}
