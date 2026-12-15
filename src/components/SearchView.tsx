import React, { useState } from 'react';
import { Film, Search, X } from 'lucide-react';
import { GenreName, MediaItem } from '../types/movie';
import { MovieCard } from './MovieCard';

interface SearchViewProps {
  items: MediaItem[];
  watchlistIds: string[];
  onToggleWatchlist: (id: string) => void;
  onSelectMedia: (item: MediaItem) => void;
  onPlayMedia: (item: MediaItem) => void;
}

const MOOD_FILTERS: { label: string; genre?: GenreName }[] = [
  { label: 'All Titles' },
  { label: 'Action', genre: 'Action' },
  { label: 'Sci-Fi', genre: 'Sci-Fi' },
  { label: 'Crime', genre: 'Crime' },
  { label: 'Drama', genre: 'Drama' },
  { label: 'Fantasy', genre: 'Fantasy' },
  { label: 'Thriller', genre: 'Thriller' },
];

export const SearchView: React.FC<SearchViewProps> = ({
  items,
  watchlistIds,
  onToggleWatchlist,
  onSelectMedia,
  onPlayMedia,
}) => {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreName | undefined>(
    undefined
  );

  const normalizedQuery = query.trim().toLowerCase();

  const results = items.filter((item) => {
    const matchesGenre =
      !selectedGenre || item.genres.includes(selectedGenre);
    if (!normalizedQuery) return matchesGenre;

    const matchesText =
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.director.toLowerCase().includes(normalizedQuery) ||
      String(item.year).includes(normalizedQuery) ||
      item.genres.some((g) => g.toLowerCase().includes(normalizedQuery)) ||
      item.cast.some((c) => c.name.toLowerCase().includes(normalizedQuery));

    return matchesGenre && matchesText;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Search New Movies
        </h1>
        <p className="mt-1 text-sm text-[#9CA3AF]">
          Find films or series by title, cast member, director, year, or genre.
        </p>

        {/* Search Input */}
        <div className="mt-5 relative max-w-2xl">
          <Search className="w-5 h-5 text-[#F5B932] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, cast, director, or year..."
            className="w-full h-13 pl-12 pr-12 rounded-xl bg-[#13161F] border border-white/12 text-white placeholder:text-white/40 text-sm sm:text-base focus:outline-none focus:border-[#F5B932] focus:ring-1 focus:ring-[#F5B932] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Genre Quick Filter Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {MOOD_FILTERS.map((f) => {
            const active = selectedGenre === f.genre;
            return (
              <button
                key={f.label}
                type="button"
                onClick={() => setSelectedGenre(f.genre)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F5B932] text-[#0B0D12] border-[#F5B932]'
                    : 'bg-[#13161F] text-[#9CA3AF] border-white/8 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between border-t border-white/8 pt-6">
        <h2 className="font-display text-lg font-semibold text-white">
          {normalizedQuery ? `Results for "${query}"` : 'Discover Catalog'}
        </h2>
        <span className="text-xs text-[#9CA3AF] tabular-nums">
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </span>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl bg-[#13161F] border border-white/8 p-12 text-center">
          <Film className="w-9 h-9 text-[#F5B932] mx-auto mb-3" />
          <p className="font-display text-lg font-semibold text-white">
            No matching titles found
          </p>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Try searching for Christopher Nolan, Batman, Peaky Blinders, or Sci-Fi.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedGenre(undefined);
            }}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#F5B932] text-[#0B0D12] font-display font-bold text-xs cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {results.map((item) => (
            <MovieCard
              key={item.id}
              item={item}
              isInWatchlist={watchlistIds.includes(item.id)}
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
