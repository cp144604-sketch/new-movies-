import React from 'react';
import { Bookmark, Compass } from 'lucide-react';
import { MediaItem } from '../types/movie';
import { MovieCard } from './MovieCard';

interface WatchlistViewProps {
  items: MediaItem[];
  watchlistIds: string[];
  onToggleWatchlist: (id: string) => void;
  onSelectMedia: (item: MediaItem) => void;
  onPlayMedia: (item: MediaItem) => void;
  onBrowseCatalog: () => void;
}

export const WatchlistView: React.FC<WatchlistViewProps> = ({
  items,
  watchlistIds,
  onToggleWatchlist,
  onSelectMedia,
  onPlayMedia,
  onBrowseCatalog,
}) => {
  const savedItems = items.filter((item) => watchlistIds.includes(item.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Your Watchlist
          </h1>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Saved movies and series ready to screen anytime.
          </p>
        </div>
        <span className="text-xs font-medium text-[#F5B932] tabular-nums">
          {savedItems.length} saved
        </span>
      </div>

      {savedItems.length === 0 ? (
        <div className="rounded-2xl bg-[#13161F] border border-white/8 p-12 text-center">
          <Bookmark className="w-9 h-9 text-[#F5B932] mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-white">
            Your watchlist is empty
          </h2>
          <p className="mt-1 text-sm text-[#9CA3AF] max-w-md mx-auto">
            Tap the heart icon on any movie or series card to save it here for quick access.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-6 h-11 px-6 rounded-xl bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12] font-display font-bold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Catalog</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {savedItems.map((item) => (
            <MovieCard
              key={item.id}
              item={item}
              isInWatchlist={true}
              onToggleWatchlist={onToggleWatchlist}
              onSelect={onSelectMedia}
              onPlay={(m) => onPlayMedia(m)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
