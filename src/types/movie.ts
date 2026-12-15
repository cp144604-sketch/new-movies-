export type MediaType = 'movie' | 'series';

export type GenreName =
  | 'Action'
  | 'Sci-Fi'
  | 'Crime'
  | 'Drama'
  | 'Fantasy'
  | 'Thriller'
  | 'Adventure';

export interface CastMember {
  name: string;
  role: string;
  accentColor: string;
}

export interface EpisodeItem {
  number: number;
  title: string;
  duration: string;
  durationSeconds: number;
  synopsis: string;
}

export interface PosterTheme {
  bgFrom: string;
  bgVia: string;
  bgTo: string;
  accent: string;
  motif: 'arch' | 'prism' | 'eclipse' | 'crown' | 'blades' | 'horizon';
  tagline: string;
}

export interface MediaItem {
  id: string;
  title: string;
  type: MediaType;
  year: number;
  duration: string;
  durationSeconds: number;
  rating: number;
  ageRating: string;
  genres: GenreName[];
  language: string;
  subtitles: string[];
  director: string;
  synopsis: string;
  backdropUrl?: string;
  posterUrl?: string;
  videoUrl?: string;
  isAdminUpload?: boolean;
  posterTheme: PosterTheme;
  featured?: boolean;
  trending?: boolean;
  vaultRank?: number;
  isNew?: boolean;
  cast: CastMember[];
  episodes?: EpisodeItem[];
}

export interface ContinueWatchingEntry {
  mediaId: string;
  progressPercent: number;
  remainingLabel: string;
  currentTimeSeconds: number;
  episodeNumber?: number;
  updatedAt: number;
}

export type AppTab = 'home' | 'browse' | 'search' | 'watchlist' | 'account';
export type TypeFilter = 'all' | 'movie' | 'series';

export interface UserPreferences {
  quality: '4K UHD' | '1080p' | '720p';
  subtitleLang: 'English' | 'Gujarati' | 'Hindi' | 'Off';
  autoplayNext: boolean;
}
