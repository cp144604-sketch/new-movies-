import React from 'react';
import { Heart, Play, Star } from 'lucide-react';
import { MediaItem } from '../types/movie';
import { PosterArtwork } from './PosterArtwork';

interface MovieCardProps {
  item: MediaItem;
  isInWatchlist: boolean;
  onToggleWatchlist: (id: string) => void;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  rankNumber?: number;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  item,
  isInWatchlist,
  onToggleWatchlist,
  onSelect,
  onPlay,
  rankNumber,
}) => {
  return (
    <div className="group relative flex flex-col">
      <div className="relative flex items-end">
        {rankNumber !== undefined && (
          <span
            aria-hidden="true"
            className="font-display font-extrabold text-6xl sm:text-7xl leading-none tracking-tighter text-white/15 select-none mr-[-14px] z-0 tabular-nums transition-colors group-hover:text-[#F5B932]/40"
          >
            {rankNumber}
          </span>
        )}

        <div className="relative z-10 w-full aspect-[3/4] rounded-xl overflow-hidden bg-[#13161F] border border-white/8 transition-transform duration-200 group-hover:-translate-y-1">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B932]"
            aria-label={`View details for ${item.title}`}
          >
            <PosterArtwork
              item={item}
              className="transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/90 via-transparent to-black/25 pointer-events-none" />
          </button>

          {/* Watchlist Heart Toggle — 44x44 touch target */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(item.id);
            }}
            aria-label={
              isInWatchlist
                ? `Remove ${item.title} from watchlist`
                : `Add ${item.title} to watchlist`
            }
            className="absolute top-1.5 right-1.5 z-20 w-10 h-10 rounded-full bg-[#0B0D12]/70 backdrop-blur-sm flex items-center justify-center text-white hover:bg-[#0B0D12] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isInWatchlist
                  ? 'fill-[#F5B932] text-[#F5B932]'
                  : 'text-white/80'
              }`}
            />
          </button>

          {/* Bottom-left clean rating & quick play button */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between pointer-events-none">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-white tabular-nums drop-shadow">
              <Star className="w-3.5 h-3.5 fill-[#F5B932] text-[#F5B932]" />
              <span>{item.rating.toFixed(1)}</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlay(item);
              }}
              aria-label={`Watch ${item.title} now`}
              className="pointer-events-auto opacity-0 group-hover:opacity-100 focus:opacity-100 w-9 h-9 rounded-full bg-[#F5B932] text-[#0B0D12] flex items-center justify-center shadow-lg transition-opacity cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Unboxed clean typography metadata below card */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        className={`mt-2.5 text-left cursor-pointer ${
          rankNumber !== undefined ? 'pl-5' : ''
        }`}
      >
        <h3 className="font-display text-sm font-semibold text-white group-hover:text-[#F5B932] transition-colors truncate">
          {item.title}
        </h3>
        <p className="mt-0.5 text-xs text-[#9CA3AF] truncate tabular-nums">
          {item.year} · {item.duration} · {item.genres[0]}
        </p>
      </button>
    </div>
  );
};
