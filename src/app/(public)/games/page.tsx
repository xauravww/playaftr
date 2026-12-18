import { publicMetadata } from '@/lib/site-seo';
import GamesContent from './GamesContent';

export const metadata = publicMetadata('/games');

export default function GamesPage() {
  return <GamesContent />;
}
