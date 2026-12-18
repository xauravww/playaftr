import { publicMetadata } from '@/lib/site-seo';
import BookContent from './BookContent';

export const metadata = publicMetadata('/book');

export default function BookPage() {
  return <BookContent />;
}
