import { publicMetadata } from '@/lib/site-seo';
import TermsContent from './TermsContent';

export const metadata = publicMetadata('/terms');

export default function TermsPage() {
  return <TermsContent />;
}
