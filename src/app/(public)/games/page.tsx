import GamesSection from '@/components/GamesSection';
import PageHeader from '@/components/PageHeader';
import { publicMetadata } from '@/lib/site-seo';

export const metadata = publicMetadata('/games');

export default function GamesPage() {
  return (
    <>
      <PageHeader path="/games" title="PS4 and PS5 game library" intro="See the discs on the PlayAftr shelf. Search by title or filter by console and genre." />
      <GamesSection standalone />
    </>
  );
}
