import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  Info,
  Play,
  Star,
} from 'lucide-react';
import {
  ContinueWatchingEntry,
  GenreName,
  MediaItem,
  TypeFilter,
} from '../types/movie';
import { MovieCard } from './MovieCard';
import { PosterArtwork } from './PosterArtwork';

interface HomeViewProps {
  items: MediaItem[];
  continueWatching: ContinueWatchingEntry[];
  watchlistIds: string[];
  typeFilter: TypeFilter;
  genreFilter: GenreName | 'All';
  onChangeTypeFilter: (type: TypeFilter) => void;
  onChangeGenreFilter: (genre: GenreName | 'All') => void;
  onToggleWatchlist: (id: string) => void;
  onSelectMedia: (item: MediaItem) => void;
  onPlayMedia: (item: MediaItem, startAtSeconds?: number, episodeNumber?: number) => void;
  isBrowseMode?: boolean;
}

const GENRE_OPTIONS: (GenreName | 'All')[] = [
  'All',
  'Action',
  'Sci-Fi',
  'Crime',
  'Drama',
  'Fantasy',
  'Thriller',
];

export const HomeView: React.FC<HomeViewProps> = ({
  items,
  continueWatching,
  watchlistIds,
  typeFilter,
  genreFilter,
  onChangeTypeFilter,
  onChangeGenreFilter,
  onToggleWatchlist,
  onSelectMedia,
  onPlayMedia,
  isBrowseMode = false,
}) => {
  const featuredItems = items.filter((item) => item.featured);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (featuredItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % featuredItems.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [featuredItems.length]);

  const activeHero = featuredItems[heroIndex % Math.max(featuredItems.length, 1)] || items[0];

  const filteredItems = items.filter((item) => {
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesGenre =
      genreFilter === 'All' || item.genres.includes(genreFilter);
    return matchesType && matchesGenre;
  });

  const topVaultItems = [...items]
    .filter((item) => item.vaultRank !== undefined)
    .sort((a, b) => (a.vaultRank || 99) - (b.vaultRank || 99))
    .slice(0, 10);

  const continueCards = continueWatching
    .map((entry) => {
      const media = items.find((m) => m.id === entry.mediaId);
      return media ? { entry, media } : null;
    })
    .filter((pair): pair is { entry: ContinueWatchingEntry; media: MediaItem } => pair !== null);

  const handlePrevHero = () => {
    setHeroIndex((prev) => (prev - 1 + featuredItems.length) % featuredItems.length);
  };

  const handleNextHero = () => {
    setHeroIndex((prev) => (prev + 1) % featuredItems.length);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-10">
      {/* Interactive Filter Segmented Controls */}
      <section aria-label="Catalog Filters" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#13161F] border border-white/8 self-start">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'movie', label: 'Movies' },
              { id: 'series', label: 'Series' },
            ] as { id: TypeFilter; label: string }[]
          ).map((tab) => {
            const active = typeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTypeFilter(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F5B932] text-[#0B0D12]'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {GENRE_OPTIONS.map((genre) => {
            const active = genreFilter === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => onChangeGenreFilter(genre)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B0D12] border-white'
                    : 'bg-[#13161F] text-[#9CA3AF] border-white/8 hover:text-white hover:border-white/20'
                }`}
              >
                {genre === 'All' ? 'All Genres' : genre}
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Hero Spotlight Carousel (shown on Home when not strictly in Browse grid mode) */}
      {!isBrowseMode && activeHero && (
        <section
          aria-label="Featured Spotlight"
          className="relative rounded-2xl overflow-hidden bg-[#13161F] border border-white/10 min-h-[380px] sm:min-h-[430px] lg:min-h-[470px] flex items-end"
        >
          <div className="absolute inset-0">
            <PosterArtwork item={activeHero} variant="backdrop" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/65 to-[#0B0D12]/25" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D12]/95 via-[#0B0D12]/60 to-transparent" />
          </div>

          {/* Carousel Prev/Next Controls */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleWatchlist(activeHero.id)}
              aria-label={
                watchlistIds.includes(activeHero.id)
                  ? `Remove ${activeHero.title} from watchlist`
                  : `Add ${activeHero.title} to watchlist`
              }
              className="w-11 h-11 rounded-full bg-[#0B0D12]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:border-[#F5B932] transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  watchlistIds.includes(activeHero.id)
                    ? 'fill-[#F5B932] text-[#F5B932]'
                    : 'text-white'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={handlePrevHero}
              aria-label="Previous featured movie"
              className="w-11 h-11 rounded-full bg-[#0B0D12]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:border-[#F5B932] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNextHero}
              aria-label="Next featured movie"
              className="w-11 h-11 rounded-full bg-[#0B0D12]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:border-[#F5B932] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5B932] mb-2">
                Now Screening · {activeHero.type === 'movie' ? 'Feature Film' : 'Original Series'}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08] text-balance">
                {activeHero.title}
              </h1>

              {/* Clean unboxed metadata */}
              <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#E5E7EB] tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-[#F5B932]">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{activeHero.rating.toFixed(1)}</span>
                </span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span>{activeHero.year}</span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span>{activeHero.duration}</span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span>{activeHero.genres.join(' / ')}</span>
              </div>

              <p className="mt-3 text-sm sm:text-base text-[#D1D5DB] line-clamp-2 max-w-xl leading-relaxed">
                {activeHero.synopsis}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPlayMedia(activeHero)}
                  className="h-11 px-6 rounded-xl bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-[#F5B932]/15"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Now</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMedia(activeHero)}
                  className="h-11 px-5 rounded-xl bg-[#181B24]/90 hover:bg-[#232734] text-white border border-white/15 font-medium text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Info className="w-4 h-4 text-[#F5B932]" />
                  <span>Details & Cast</span>
                </button>
              </div>
            </div>

            {/* Carousel Dots */}
            <div className="flex items-center gap-2 self-start lg:self-end">
              {featuredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Show ${item.title}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === heroIndex
                      ? 'w-7 bg-[#F5B932]'
                      : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Continue Watching Section */}
      {!isBrowseMode && continueCards.length > 0 && typeFilter === 'all' && genreFilter === 'All' && (
        <section aria-labelledby="continue-watching-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="continue-watching-heading"
              className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight"
            >
              Continue Watching
            </h2>
            <span className="text-xs text-[#9CA3AF] tabular-nums">
              {continueCards.length} in progress
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {continueCards.map(({ entry, media }) => (
              <button
                key={entry.mediaId}
                type="button"
                onClick={() =>
                  onPlayMedia(media, entry.currentTimeSeconds, entry.episodeNumber)
                }
                className="group relative flex items-center gap-4 p-3 rounded-xl bg-[#13161F] hover:bg-[#191D29] border border-white/8 transition-colors text-left cursor-pointer"
              >
                <div className="relative w-28 sm:w-32 aspect-video rounded-lg overflow-hidden shrink-0 bg-[#0B0D12]">
                  <PosterArtwork item={media} variant="backdrop" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="w-9 h-9 rounded-full bg-[#F5B932] text-[#0B0D12] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-sm font-semibold text-white truncate group-hover:text-[#F5B932] transition-colors">
                    {media.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9CA3AF] truncate tabular-nums">
                    {entry.episodeNumber ? `Episode ${entry.episodeNumber} · ` : ''}
                    {entry.remainingLabel}
                  </p>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F5B932]"
                      style={{ width: `${Math.min(100, Math.max(5, entry.progressPercent))}%` }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Top 10 Vault Section */}
      {!isBrowseMode && typeFilter === 'all' && genreFilter === 'All' && (
        <section aria-labelledby="vault-heading">
          <div className="flex items-center justify-between mb-4">
            <h2
              id="vault-heading"
              className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight"
            >
              Top 10 Vault
            </h2>
            <span className="text-xs font-medium text-[#F5B932]">
              All-Time Highest Rated
            </span>
          </div>

          <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2">
            {topVaultItems.map((item, idx) => (
              <div key={item.id} className="w-[165px] sm:w-[190px] shrink-0">
                <MovieCard
                  item={item}
                  rankNumber={idx + 1}
                  isInWatchlist={watchlistIds.includes(item.id)}
                  onToggleWatchlist={onToggleWatchlist}
                  onSelect={onSelectMedia}
                  onPlay={(m) => onPlayMedia(m)}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trending Now & Filtered Catalog Grid */}
      <section aria-labelledby="catalog-heading">
        <div className="flex items-center justify-between mb-5">
          <h2
            id="catalog-heading"
            className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight"
          >
            {isBrowseMode
              ? 'All Films & Series'
              : typeFilter === 'all' && genreFilter === 'All'
                ? 'Trending Now'
                : `${genreFilter === 'All' ? '' : `${genreFilter} `}${
                    typeFilter === 'movie'
                      ? 'Movies'
                      : typeFilter === 'series'
                        ? 'Series'
                        : 'Catalog'
                  }`}
          </h2>
          <span className="text-xs text-[#9CA3AF] tabular-nums">
            {filteredItems.length} {filteredItems.length === 1 ? 'title' : 'titles'}
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl bg-[#13161F] border border-white/8 p-10 text-center">
            <Film className="w-8 h-8 text-[#F5B932] mx-auto mb-3" />
            <p className="font-display text-lg font-semibold text-white">
              No titles match those filters
            </p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Reset your genre or type selection to see the full New Movies library.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeTypeFilter('all');
                onChangeGenreFilter('All');
              }}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#F5B932] text-[#0B0D12] font-display font-bold text-xs cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {filteredItems.map((item) => (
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
      </section>
    </div>
  );
};
