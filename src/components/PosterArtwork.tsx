import React, { useState } from 'react';
import { Film } from 'lucide-react';
import { MediaItem } from '../types/movie';

interface PosterArtworkProps {
  item: MediaItem;
  className?: string;
  variant?: 'poster' | 'backdrop';
}

export const PosterArtwork: React.FC<PosterArtworkProps> = ({
  item,
  className = '',
  variant = 'poster',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const src = variant === 'backdrop' ? item.backdropUrl || item.posterUrl : item.posterUrl;
  const showImage = Boolean(src) && !imgFailed;

  if (showImage && src) {
    return (
      <img
        src={src}
        alt={`${item.title} artwork`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const { bgFrom, bgVia, bgTo, accent, motif, tagline } = item.posterTheme;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between p-4 ${className}`}
      style={{
        background: `linear-gradient(155deg, ${bgFrom} 0%, ${bgVia} 52%, ${bgTo} 100%)`,
      }}
    >
      {/* Bespoke geometric SVG cinema motif */}
      <svg
        viewBox="0 0 300 400"
        className="absolute inset-0 w-full h-full opacity-45 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${item.id}`} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={bgTo} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="300" height="400" fill={`url(#glow-${item.id})`} />
        {motif === 'eclipse' && (
          <>
            <circle cx="150" cy="155" r="76" stroke={accent} strokeWidth="2" fill="none" strokeOpacity="0.55" />
            <circle cx="150" cy="155" r="54" fill={bgTo} fillOpacity="0.85" />
            <ellipse cx="150" cy="155" rx="115" ry="22" stroke={accent} strokeWidth="1.5" fill="none" strokeOpacity="0.4" transform="rotate(-18 150 155)" />
          </>
        )}
        {motif === 'crown' && (
          <>
            <path d="M55 215 L85 125 L150 170 L215 125 L245 215 Z" stroke={accent} strokeWidth="2" fill="none" strokeOpacity="0.5" />
            <line x1="55" y1="232" x2="245" y2="232" stroke={accent} strokeWidth="1.5" strokeOpacity="0.4" />
          </>
        )}
        {motif === 'prism' && (
          <>
            <polygon points="150,70 245,235 55,235" stroke={accent} strokeWidth="2" fill="none" strokeOpacity="0.5" />
            <polygon points="150,105 215,220 85,220" stroke="#FFFFFF" strokeWidth="1" fill="none" strokeOpacity="0.22" />
          </>
        )}
        {motif === 'blades' && (
          <>
            <line x1="35" y1="310" x2="265" y2="85" stroke={accent} strokeWidth="2" strokeOpacity="0.45" />
            <line x1="80" y1="330" x2="275" y2="140" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.2" />
            <circle cx="150" cy="185" r="65" stroke={accent} strokeWidth="1.2" fill="none" strokeOpacity="0.3" />
          </>
        )}
        {motif === 'arch' && (
          <>
            <path d="M70 300 L70 150 A80 80 0 0 1 230 150 L230 300" stroke={accent} strokeWidth="2" fill="none" strokeOpacity="0.5" />
            <path d="M100 300 L100 165 A50 50 0 0 1 200 165 L200 300" stroke="#FFFFFF" strokeWidth="1" fill="none" strokeOpacity="0.22" />
          </>
        )}
        {motif === 'horizon' && (
          <>
            <circle cx="150" cy="195" r="58" stroke={accent} strokeWidth="2" fill="none" strokeOpacity="0.55" />
            <line x1="25" y1="220" x2="275" y2="220" stroke={accent} strokeWidth="1.5" strokeOpacity="0.45" />
            <line x1="45" y1="240" x2="255" y2="240" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.2" />
          </>
        )}
      </svg>

      {/* Top subtle emblem */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-medium tracking-wide text-white/65">
        <span className="inline-flex items-center gap-1.5">
          <Film className="w-3.5 h-3.5" style={{ color: accent }} />
          <span>{item.year}</span>
        </span>
        <span className="tabular-nums">{item.ageRating}</span>
      </div>

      {/* Bottom typographic title lockup */}
      <div className="relative z-10 mt-auto pt-8">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/55 mb-1.5 line-clamp-1">
          {tagline}
        </p>
        <h3 className="font-display text-lg sm:text-xl font-bold leading-tight text-white tracking-tight">
          {item.title}
        </h3>
        <p className="mt-1 text-xs text-white/60 truncate">
          {item.director}
        </p>
      </div>
    </div>
  );
};
