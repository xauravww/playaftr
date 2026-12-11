import { BookingPanel } from '@/components/BookingModal';
import BookingTicketModal from '@/components/BookingTicketModal';
import { publicContainer } from '@/components/public/PublicUI';
import { publicMetadata } from '@/lib/site-seo';

export const metadata = publicMetadata('/book');

export default function BookPage() {
  return (
    <>
      <section className={`${publicContainer} flex flex-1 items-center justify-center py-8 sm:py-10`} aria-labelledby="book-page-title">
        <h1 id="book-page-title" className="sr-only">Book a gaming slot</h1>
        <div className="w-full flex justify-center">
          <BookingPanel />
        </div>
      </section>
      <BookingTicketModal />
    </>
  );
}
