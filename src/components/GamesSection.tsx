'use client';

import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useGamingCafe } from '@/context/GamingCafeContext';
import type { Game, GameCategory, GamePlatform } from '@/types';
import GuestBookingModal from '@/components/GuestBookingModal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Badge } from '@/components/ui/Badge';
import { FormButton, FormInput } from '@/components/ui/FormControls';
import GameCoverArt from '@/components/GameCoverArt';
import { PublicLink, publicContainer, publicPanel } from '@/components/public/PublicUI';
import { useT } from '@/context/LangContext';

const genres = [
  { value: 'all', label: 'All genres' }, { value: 'fps', label: 'Shooters' },
  { value: 'racing', label: 'Racing' }, { value: 'fighting', label: 'Fighting' },
  { value: 'battle-royale', label: 'Battle royale' }, { value: 'rpg-aaa', label: 'Story and action' },
  { value: 'sports', label: 'Sports' }, { value: 'party', label: 'Party' },
];
const consoles = [{ value: 'all', label: 'All consoles' }, { value: 'PS4', label: 'PS4' }, { value: 'PS5', label: 'PS5' }];
const pageSize = 12;
const shelfPicks = ['fc26', 'tekken8', 'gt7', 'rdr2'];

export default function GamesSection({ standalone = false }: { standalone?: boolean }) {
  const { games } = useGamingCafe();
  return standalone ? <GameCatalog games={games} /> : <GamePreview games={games} />;
}

function GamePreview({ games }: { games: Game[] }) {
  const t = useT();
  const available = games.filter((game) => !game.isSoldOut);
  const featured = shelfPicks.flatMap((id) => available.filter((game) => game.id === id));
  const titles = [...featured, ...available.filter((game) => !shelfPicks.includes(game.id))].slice(0, 4);

  return (
    <section id="games" aria-labelledby="games-heading" className={`${publicContainer} scroll-mt-24 py-8`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="games-heading" className="font-dela text-2xl sm:text-3xl">{t('On the game shelf')}</h2>
          <p className="mt-1 text-sm text-(--ink-black)/75">{t('Browse the PS4 and PS5 discs at the café.')}</p>
        </div>
        <PublicLink href="/games" variant="text">{t('View the game library')} <ArrowRight size={16} aria-hidden="true" /></PublicLink>
      </div>
      {titles.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 sm:gap-4">
          {titles.map((game) => <GameTile key={game.id} game={game} />)}
        </ul>
      ) : <p className={`${publicPanel} p-5 text-sm text-(--ink-black)/75`}>{t('Ask the desk what’s on the shelf today.')}</p>}
    </section>
  );
}

function GameCatalog({ games }: { games: Game[] }) {
  const t = useT();
  const [genre, setGenre] = useState<GameCategory | 'all'>('all');
  const [platform, setPlatform] = useState<GamePlatform | 'all'>('all');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [bookingOpen, setBookingOpen] = useState(false);

  const query = search.trim().toLowerCase();
  const filtered = games.filter((game) => (
    (genre === 'all' || game.category === genre) && (platform === 'all' || game.platforms.includes(platform)) &&
    `${game.title} ${game.description} ${game.platforms.join(' ')}`.toLowerCase().includes(query)
  ));

  function clear() {
    setGenre('all');
    setPlatform('all');
    setSearch('');
    setLimit(pageSize);
  }

  const genreOptions = genres.map((option) => ({ ...option, label: t(option.label) }));
  const consoleOptions = consoles.map((option) => ({ ...option, label: t(option.label) }));

  return (
    <section id="games" aria-label={t('Game library')} className={`${publicContainer} space-y-5 pb-10 sm:pb-12`}>
      <div className={`${publicPanel} space-y-3 p-4 sm:p-5`}>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_11rem_11rem]">
          <div className="relative min-w-0">
            <FormInput type="search" label={t('Search the library')} placeholder={t('Search by game title')} value={search} onChange={(event) => { setSearch(event.target.value); setLimit(pageSize); }} className="pl-9! [&::-webkit-search-cancel-button]:hidden" />
            <Search className="pointer-events-none absolute top-10 left-3 text-(--ink-black)/70" size={17} aria-hidden="true" />
          </div>
          <CustomSelect label={t('Genre')} value={genre} onChange={(value) => { setGenre(value as GameCategory | 'all'); setLimit(pageSize); }} options={genreOptions} />
          <CustomSelect label={t('Console')} value={platform} onChange={(value) => { setPlatform(value as GamePlatform | 'all'); setLimit(pageSize); }} options={consoleOptions} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm text-(--ink-black)/75">
            {filtered.length === 1
              ? t(`${filtered.length} game found`, `${filtered.length} गेम मिला`)
              : t(`${filtered.length} games found`, `${filtered.length} गेम मिले`)}
          </p>
          <FormButton size="sm" onClick={() => setBookingOpen(true)}>{t('Book a slot')} <ArrowRight size={16} aria-hidden="true" /></FormButton>
        </div>
      </div>

      {filtered.length > 0 ? (
        <>
          <h2 className="sr-only">{t('Game titles')}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {filtered.slice(0, limit).map((game) => <GameTile key={game.id} game={game} onBook={game.isSoldOut ? undefined : () => setBookingOpen(true)} />)}
          </ul>
          {limit < filtered.length && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--ink-black)/15 pt-4">
              <p className="text-sm text-(--ink-black)/75">{t(`Showing ${limit} of ${filtered.length} games`, `${filtered.length} में से ${limit} गेम दिख रहे हैं`)}</p>
              <FormButton variant="secondary" onClick={() => setLimit((count) => count + pageSize)}>{t('Show more')}</FormButton>
            </div>
          )}
        </>
      ) : (
        <div className={`${publicPanel} space-y-3 p-6 text-center sm:p-8`}>
          <h2 className="text-lg font-bold">{games.length ? t('No games match your filters') : t('No games to show right now')}</h2>
          <p className="text-sm text-(--ink-black)/75">{games.length ? t('Try a different search or clear the filters.') : t('Contact the desk to ask what’s available.')}</p>
          {games.length ? <FormButton variant="secondary" onClick={clear}>{t('Clear filters')}</FormButton> : <PublicLink href="/contact">{t('Contact the desk')}</PublicLink>}
        </div>
      )}

      <GuestBookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </section>
  );
}

function GameTile({ game, onBook }: { game: Game; onBook?: () => void }) {
  const t = useT();

  return (
    <li className={`${publicPanel} flex flex-col overflow-hidden`}>
      <div className="relative aspect-[16/9] bg-(--ink-black)"><GameCoverArt game={game} /></div>
      <div className="flex flex-1 flex-col items-start gap-2.5 p-3 sm:p-4">
        <h3 className="line-clamp-2 wrap-anywhere text-sm leading-snug font-bold sm:text-base">{game.title}</h3>
        <div className="flex flex-wrap gap-1">
          {game.platforms.map((platform) => <Badge key={platform} variant="paper" className="border! border-(--ink-black)/25! px-2! py-0.5! font-space text-[11px]! shadow-none!">{platform}</Badge>)}
          {game.isSoldOut && <span className="px-1 text-xs font-medium text-(--ink-black)/75">{t('Unavailable')}</span>}
        </div>
        {onBook && <FormButton variant="ghost" size="sm" onClick={onBook} aria-label={t(`Book a slot to play ${game.title}`, `${game.title} खेलने के लिए स्लॉट बुक करें`)} className="-ml-2 mt-auto justify-start! gap-1.5! px-2!">{t('Book a slot')} <ArrowRight size={14} aria-hidden="true" /></FormButton>}
      </div>
    </li>
  );
}
