import { publicMetadata } from '@/lib/site-seo';
import PrivacyContent from './PrivacyContent';

export const metadata = publicMetadata('/privacy');

export default function PrivacyPage() {
  return <PrivacyContent />;
}
