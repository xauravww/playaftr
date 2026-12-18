'use client';

import { Game, GameCategory } from '@/types';
import Image from 'next/image';
import { useT } from '@/context/LangContext';

// Original vector "cover art" per game, no stock photos.
// The glyph comes from the genre, the colours from a hash of the game id,
// so every title in the shelf gets a consistent but distinct card.
const CATEGORY_GLYPHS: Record<GameCategory, string[]> = {
  fps: ['crosshair'],
  racing: ['speed'],
  fighting: ['fist'],
  'battle-royale': ['ring'],
  sports: ['ball'],
  'rpg-aaa': ['peak', 'slash', 'mask'],
  party: ['pad'],
};

const PALETTES = [
  { accent: '#d2e823', accent2: '#00f0ff' },
  { accent: '#ff3366', accent2: '#d2e823' },
  { accent: '#00f0ff', accent2: '#ffffff' },
  { accent: '#ffffff', accent2: '#d2e823' },
  { accent: '#ff3366', accent2: '#00f0ff' },
  { accent: '#d2e823', accent2: '#ff3366' },
];

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function Glyph({ kind, accent, accent2 }: { kind: string; accent: string; accent2: string }) {
  switch (kind) {
    case 'sun':
      return (
        <g>
          <circle cx="120" cy="78" r="30" fill={accent} fillOpacity="0.9" />
          <rect x="60" y="120" width="120" height="10" fill={accent2} />
          <rect x="72" y="140" width="96" height="8" fill={accent2} fillOpacity="0.6" />
          <rect x="84" y="156" width="72" height="8" fill={accent2} fillOpacity="0.4" />
        </g>
      );
    case 'claw':
      return (
        <g stroke={accent} strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M70 140 L95 70 M100 140 L115 55 M130 140 L135 65 M160 140 L160 80" />
          <path d="M60 150 L170 150" stroke={accent2} strokeWidth="5" />
        </g>
      );
    case 'peak':
      return (
        <g>
          <polygon points="60,150 120,55 180,150" fill={accent2} fillOpacity="0.9" />
          <polygon points="110,150 140,90 175,150" fill={accent} fillOpacity="0.8" />
          <circle cx="140" cy="70" r="20" fill={accent} fillOpacity="0.9" />
        </g>
      );
    case 'slash':
      return (
        <g stroke={accent} strokeWidth="7" fill="none" strokeLinecap="round">
          <path d="M60 60 L180 180" />
          <path d="M70 45 L150 130" stroke={accent2} strokeWidth="4" />
        </g>
      );
    case 'crosshair':
      return (
        <g stroke={accent} strokeWidth="4" fill="none">
          <circle cx="120" cy="110" r="28" />
          <path d="M120 60 V80 M120 140 V160 M70 110 H90 M150 110 H170" />
        </g>
      );
    case 'ring':
      return (
        <g>
          <ellipse cx="120" cy="110" rx="60" ry="26" fill="none" stroke={accent} strokeWidth="8" />
          <ellipse cx="120" cy="110" rx="60" ry="26" fill="none" stroke={accent2} strokeWidth="3" strokeDasharray="8 10" />
        </g>
      );
    case 'dune':
      return (
        <g fill={accent}>
          <path d="M60 150 Q90 70 120 110 Q150 40 180 150 Z" fillOpacity="0.85" />
          <circle cx="150" cy="95" r="8" fill={accent2} />
        </g>
      );
    case 'wing':
      return (
        <g>
          <polygon points="120,60 170,150 120,125 70,150" fill={accent} />
          <line x1="120" y1="60" x2="120" y2="125" stroke={accent2} strokeWidth="4" />
        </g>
      );
    case 'mask':
      return (
        <g>
          <path d="M70 110 Q120 60 170 110 Q150 160 120 150 Q90 160 70 110" fill={accent} fillOpacity="0.85" />
          <circle cx="100" cy="115" r="6" fill={accent2} />
          <circle cx="140" cy="115" r="6" fill={accent2} />
        </g>
      );
    case 'speed':
      return (
        <g>
          <path d="M60 130 A60 60 0 0 1 180 130" fill="none" stroke={accent} strokeWidth="10" strokeLinecap="round" />
          <path d="M120 130 L156 92" stroke={accent2} strokeWidth="6" strokeLinecap="round" />
          <circle cx="120" cy="130" r="9" fill={accent2} />
          <rect x="70" y="142" width="100" height="8" fill={accent} fillOpacity="0.5" />
        </g>
      );
    case 'fist':
      return (
        <g>
          <rect x="78" y="88" width="84" height="52" rx="14" fill={accent} />
          <rect x="88" y="72" width="18" height="30" rx="9" fill={accent2} />
          <rect x="112" y="64" width="18" height="36" rx="9" fill={accent2} />
          <rect x="136" y="72" width="18" height="30" rx="9" fill={accent2} />
          <rect x="66" y="108" width="18" height="24" rx="9" fill={accent2} />
        </g>
      );
    case 'ball':
      return (
        <g>
          <circle cx="120" cy="108" r="44" fill={accent} />
          <path d="M120 64 L138 82 L132 104 L108 104 L102 82 Z" fill={accent2} />
          <path d="M120 64 L120 40 M138 82 L162 74 M132 104 L146 128 M108 104 L94 128 M102 82 L78 74" stroke={accent2} strokeWidth="4" fill="none" />
        </g>
      );
    case 'pad':
      return (
        <g>
          <rect x="58" y="82" width="124" height="56" rx="24" fill={accent} />
          <rect x="80" y="100" width="26" height="8" rx="3" fill={accent2} />
          <rect x="89" y="91" width="8" height="26" rx="3" fill={accent2} />
          <circle cx="150" cy="100" r="7" fill={accent2} />
          <circle cx="164" cy="114" r="7" fill={accent2} />
        </g>
      );
    default:
      return null;
  }
}

export default function GameCoverArt({ game }: { game: Game }) {
  const t = useT();
  // If a real cover image is available, use it; otherwise fall back to vector art.
  if (game.cover) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-(--ink-black)">
        <Image
          src={game.cover}
          alt={t(`${game.title} cover art`, `${game.title} कवर आर्ट`)}
          fill
          unoptimized
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover"
        />
      </div>
    );
  }

  const hash = hashString(game.id);
  const glyphs = CATEGORY_GLYPHS[game.category] || CATEGORY_GLYPHS['rpg-aaa'];
  const glyph = glyphs[hash % glyphs.length];
  const cfg = PALETTES[(hash >>> 3) % PALETTES.length];

  return (
    <div className="relative h-full w-full overflow-hidden bg-(--ink-black)">
      <svg viewBox="0 0 240 160" className="h-full w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label={t(`${game.title} cover art`, `${game.title} कवर आर्ट`)}>
        <defs>
          <radialGradient id={`glow-${game.id}`} cx="0.5" cy="0.4" r="0.75">
            <stop offset="0" stopColor={cfg.accent} stopOpacity="0.25" />
            <stop offset="1" stopColor="#09090b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`floor-${game.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={cfg.accent} stopOpacity="0.35" />
            <stop offset="1" stopColor="#09090b" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* backdrop */}
        <rect width="240" height="160" fill="#09090b" />
        <rect width="240" height="160" fill={`url(#glow-${game.id})`} />
        <rect x="0" y="120" width="240" height="40" fill={`url(#floor-${game.id})`} />

        {/* pictogram */}
        <g transform="translate(0,4)">
          <Glyph kind={glyph} accent={cfg.accent} accent2={cfg.accent2} />
        </g>

        {/* scanlines */}
        <g fill="#000" fillOpacity="0.16">
          <rect y="10" width="240" height="2" />
          <rect y="30" width="240" height="2" />
          <rect y="50" width="240" height="2" />
          <rect y="70" width="240" height="2" />
          <rect y="90" width="240" height="2" />
          <rect y="110" width="240" height="2" />
          <rect y="130" width="240" height="2" />
          <rect y="150" width="240" height="2" />
        </g>
        {/* vignette */}
        <rect width="240" height="160" fill="none" stroke="#000" strokeOpacity="0.6" strokeWidth="10" />
      </svg>
    </div>
  );
}
