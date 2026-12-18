import { publicMetadata } from '@/lib/site-seo';
import AboutContent from './AboutContent';

export const metadata = publicMetadata('/about');

export default function AboutPage() {
  return <AboutContent />;
}
