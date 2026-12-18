import { publicMetadata } from '@/lib/site-seo';
import ContactContent from './ContactContent';

export const metadata = publicMetadata('/contact');

export default function ContactPage() {
  return <ContactContent />;
}
