'use client';

import GamesSection from '@/components/GamesSection';
import PageHeader from '@/components/PageHeader';
import { useT } from '@/context/LangContext';

export default function GamesContent() {
  const t = useT();
  return (
    <>
      <PageHeader path="/games" title={t('PS4 and PS5 game library')} intro={t('See the discs on the PlayAftr shelf. Search by title or filter by console and genre.')} />
      <GamesSection standalone />
    </>
  );
}
