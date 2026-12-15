import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clapperboard,
  Clock,
  Globe,
  Play,
  Share2,
  Star,
} from 'lucide-react';
import { MediaItem } from '../types/movie';
import { MovieCard } from './MovieCard';
import { PosterArtwork } from './PosterArtwork';

interface DetailViewProps {
  item: MediaItem;
  allItems: MediaItem[];
  watchlistIds: string[];
  userRating: number;
  onRate: (mediaId: string, stars: number) => void;
  onToggleWatchlist: (id: string) => void;
  onBack: () => void;
  onSelectMedia: (item: MediaItem) => void;
  onPlay: (item: MediaItem, startAtSeconds?: number, episodeNumber?: number, isTrailer?: boolean) => void;
}

export const DetailView: React.FC<DetailViewProps> = ({
  item,
  allItems,
  watchlistIds,
  userRating,
  onRate,
  onToggleWatchlist,
  onBack,
  onSelectMedia,
  onPlay,
}) => {
  const isInWatchlist = watchlistIds.includes(item.id);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const relatedItems = allItems
    .filter(
      (other) =>
        other.id !== item.id &&
        other.genres.some((g) => item.genres.includes(g))
    )
    .slice(0, 6);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `Watch ${item.title} (${item.year}) on New Movies`
        );
      }
    } catch {
      // Clipboard may be restricted in iframe; show toast confirmation gracefully
    }
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 2200);
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] pb-24 md:pb-12">
      {/* Top Hero Backdrop */}
      <div className="relative w-full min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0">
          <PosterArtwork item={item} variant="backdrop" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/65 to-[#0B0D12]/40" />
        </div>

        {/* Floating Top Navigation */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 pt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-4 rounded-xl bg-[#0B0D12]/75 hover:bg-[#0B0D12] backdrop-blur-md border border-white/15 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F5B932]" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share title"
              className="h-11 px-3.5 rounded-xl bg-[#0B0D12]/75 hover:bg-[#0B0D12] backdrop-blur-md border border-white/15 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedNotice ? (
                <>
                  <Check className="w-4 h-4 text-[#F5B932]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id)}
              aria-label={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
              className={`h-11 px-4 rounded-xl backdrop-blur-md border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isInWatchlist
                  ? 'bg-[#F5B932] text-[#0B0D12] border-[#F5B932]'
                  : 'bg-[#0B0D12]/75 hover:bg-[#0B0D12] text-white border-white/15'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isInWatchlist ? 'fill-current' : ''}`} />
              <span>{isInWatchlist ? 'In Watchlist' : 'Watchlist'}</span>
            </button>
          </div>
        </div>

        {/* Title & Key Metadata Over Backdrop */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 pb-8 pt-16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5B932] mb-2">
              {item.type === 'movie' ? 'Feature Film' : 'Series'} · {item.ageRating}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight text-balance">
              {item.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#D1D5DB] tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Star className="w-4 h-4 fill-[#F5B932] text-[#F5B932]" />
                <span>{item.rating.toFixed(1)}/10 IMDb</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#F5B932]" />
                <span>{item.duration}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#F5B932]" />
                <span>{item.language} · Sub: {item.subtitles.join(', ')}</span>
              </span>
              <span>{item.year}</span>
              <span>{item.genres.join(' / ')}</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onPlay(item, 0, item.episodes?.[0]?.number, false)}
                className="h-12 px-7 rounded-xl bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-[#F5B932]/15"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Now</span>
              </button>

              <button
                type="button"
                onClick={() => onPlay(item, 0, undefined, true)}
                className="h-12 px-6 rounded-xl bg-[#181B24] hover:bg-[#232734] text-white border border-white/15 font-medium text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Clapperboard className="w-4 h-4 text-[#F5B932]" />
                <span>Watch Trailer</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 mt-4 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 border-t border-white/8 pt-8">
          {/* Synopsis + Interactive Rating */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-white mb-2">
                Storyline
              </h2>
              <p className="text-base text-[#D1D5DB] leading-relaxed max-w-3xl">
                {item.synopsis}
              </p>
              <p className="mt-3 text-sm text-[#9CA3AF]">
                Directed by <span className="text-white font-medium">{item.director}</span>
              </p>
            </div>

            {/* Cast Strip */}
            <div>
              <h2 className="font-display text-lg font-bold text-white mb-4">
                Cast
              </h2>
              <div className="flex gap-5 overflow-x-auto no-scrollbar pb-2">
                {item.cast.map((actor) => {
                  const initials = actor.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('');
                  return (
                    <div
                      key={actor.name}
                      className="flex flex-col items-center text-center w-20 shrink-0"
                    >
                      <div
                        className="w-16 h-16 rounded-full flex items-center justify-center font-display font-bold text-base text-white border border-white/15"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${actor.accentColor}44, #13161F 80%)`,
                        }}
                      >
                        {initials}
                      </div>
                      <p className="mt-2 text-xs font-semibold text-white line-clamp-1">
                        {actor.name}
                      </p>
                      <p className="text-[11px] text-[#9CA3AF] line-clamp-1">
                        {actor.role}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Give Rating Card */}
          <div className="rounded-2xl bg-[#13161F] border border-white/8 p-6 h-fit">
            <h2 className="font-display text-lg font-bold text-white">
              Give Rating
            </h2>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Rate {item.title} to save your personal score.
            </p>

            <div className="mt-5 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => {
                const filled = starVal <= userRating;
                return (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => onRate(item.id, starVal)}
                    aria-label={`Rate ${starVal} out of 5 stars`}
                    className="w-11 h-11 rounded-xl bg-[#1A1E29] hover:bg-[#232836] border border-white/8 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        filled
                          ? 'fill-[#F5B932] text-[#F5B932]'
                          : 'text-white/35'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-[#9CA3AF] tabular-nums">
              {userRating > 0
                ? `Your rating: ${userRating} / 5 stars`
                : 'Tap a star to submit your rating'}
            </p>
          </div>
        </div>

        {/* Episodes List (for Series) */}
        {item.episodes && item.episodes.length > 0 && (
          <section aria-labelledby="episodes-heading" className="border-t border-white/8 pt-8">
            <div className="flex items-center justify-between mb-4">
              <h2
                id="episodes-heading"
                className="font-display text-xl font-bold text-white"
              >
                Episodes
              </h2>
              <span className="text-xs text-[#9CA3AF] tabular-nums">
                1–{item.episodes.length} Episodes
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {item.episodes.map((ep) => (
                <button
                  key={ep.number}
                  type="button"
                  onClick={() => onPlay(item, 0, ep.number, false)}
                  className="group flex items-start gap-4 p-4 rounded-xl bg-[#13161F] hover:bg-[#1A1E29] border border-white/8 text-left transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#F5B932]/15 border border-[#F5B932]/30 text-[#F5B932] flex items-center justify-center shrink-0 group-hover:bg-[#F5B932] group-hover:text-[#0B0D12] transition-colors">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-white truncate group-hover:text-[#F5B932] transition-colors">
                        Ep {ep.number} · {ep.title}
                      </h3>
                      <span className="text-xs text-[#9CA3AF] shrink-0 tabular-nums">
                        {ep.duration}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#9CA3AF] line-clamp-2 leading-relaxed">
                      {ep.synopsis}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Other Films / Related Picks */}
        {relatedItems.length > 0 && (
          <section aria-labelledby="related-heading" className="border-t border-white/8 pt-8">
            <h2
              id="related-heading"
              className="font-display text-xl font-bold text-white mb-5"
            >
              Other Films & Series
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {relatedItems.map((rel) => (
                <MovieCard
                  key={rel.id}
                  item={rel}
                  isInWatchlist={watchlistIds.includes(rel.id)}
                  onToggleWatchlist={onToggleWatchlist}
                  onSelect={onSelectMedia}
                  onPlay={(m) => onPlay(m)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
