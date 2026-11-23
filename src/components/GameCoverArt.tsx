'use client';

import { Game } from '@/types';

// Original vector "cover art" per game — no stock photos.
// Each cover uses a signature accent + pictogram, drawn in the arcade/CRT style.
const PALETTE: Record<string, { accent: string; accent2: string; glyph: string }> = {
  'game-gta6':      { accent: '#ff3366', accent2: '#d2e823', glyph: 'sun' },
  'game-wolverine': { accent: '#d2e823', accent2: '#00f0ff', glyph: 'claw' },
  'game-yotei':     { accent: '#ff3366', accent2: '#ffffff', glyph: 'peak' },
  'game-phantom':   { accent: '#d2e823', accent2: '#ff3366', glyph: 'slash' },
  'game-onimusha':  { accent: '#ffffff', accent2: '#d2e823', glyph: 'slash' },
  'game-cod':       { accent: '#ff3366', accent2: '#ffffff', glyph: 'crosshair' },
  'game-halo':      { accent: '#00f0ff', accent2: '#d2e823', glyph: 'ring' },
  'game-dune':      { accent: '#d2e823', accent2: '#ff3366', glyph: 'dune' },
  'game-ace':       { accent: '#00f0ff', accent2: '#ffffff', glyph: 'wing' },
  'game-silent':    { accent: '#ff3366', accent2: '#d2e823', glyph: 'mask' },
};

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
    default:
      return null;
  }
}

export default function GameCoverArt({ game }: { game: Game }) {
  // If a real cover image is available, use it; otherwise fall back to vector art.
  if (game.cover) {
    return (
      <div className="crt-frame relative h-full w-full bg-[#09090b] overflow-hidden">
        <img
          src={game.cover}
          alt={`${game.title} cover art`}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const cfg = PALETTE[game.id] || { accent: '#d2e823', accent2: '#ffffff', glyph: 'sun' };
  return (
    <div className="crt-frame relative h-full w-full bg-[#09090b] overflow-hidden">
      <svg viewBox="0 0 240 160" className="h-full w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${game.title} cover art`}>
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
          <Glyph kind={cfg.glyph} accent={cfg.accent} accent2={cfg.accent2} />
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
