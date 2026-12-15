import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  User,
  Video,
} from 'lucide-react';
import {
  GenreName,
  MediaItem,
  PosterTheme,
  UserPreferences,
} from '../types/movie';

interface AdminViewProps {
  isAdmin: boolean;
  adminUsername: string | null;
  items: MediaItem[];
  watchlistCount: number;
  continueCount: number;
  ratingsCount: number;
  preferences: UserPreferences;
  onAdminLogin: (username: string, remember: boolean) => void;
  onAdminSignOut: () => void;
  onAddItem: (item: MediaItem) => void;
  onToggleFeatured: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onResetCatalog: () => void;
  onUpdatePreferences: (prefs: UserPreferences) => void;
  onClearHistory: () => void;
}

const GENRE_CHOICES: GenreName[] = [
  'Action',
  'Sci-Fi',
  'Crime',
  'Drama',
  'Fantasy',
  'Thriller',
  'Adventure',
];

const POSTER_PRESETS: { label: string; theme: PosterTheme }[] = [
  {
    label: 'Golden Noir',
    theme: {
      bgFrom: '#171923',
      bgVia: '#382B14',
      bgTo: '#0B0D12',
      accent: '#F5B932',
      motif: 'eclipse',
      tagline: 'New Movies Exclusive',
    },
  },
  {
    label: 'Crimson Thriller',
    theme: {
      bgFrom: '#231217',
      bgVia: '#5E1B24',
      bgTo: '#0B0D12',
      accent: '#EF4444',
      motif: 'blades',
      tagline: 'Cinema Premiere',
    },
  },
  {
    label: 'Slate Sci-Fi',
    theme: {
      bgFrom: '#121B28',
      bgVia: '#223A54',
      bgTo: '#0B0D12',
      accent: '#60A5FA',
      motif: 'arch',
      tagline: 'Beyond The Horizon',
    },
  },
];

export const AdminView: React.FC<AdminViewProps> = ({
  isAdmin,
  adminUsername,
  items,
  watchlistCount,
  continueCount,
  ratingsCount,
  preferences,
  onAdminLogin,
  onAdminSignOut,
  onAddItem,
  onToggleFeatured,
  onDeleteItem,
  onResetCatalog,
  onUpdatePreferences,
  onClearHistory,
}) => {
  // Admin Login Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState('');

  // Admin Single-Movie Upload Form State
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('2026');
  const [duration, setDuration] = useState('2h 15m');
  const [durationSeconds, setDurationSeconds] = useState(8100);
  const [rating, setRating] = useState('8.5');
  const [director, setDirector] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [posterFileName, setPosterFileName] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFileName, setVideoFileName] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<GenreName[]>(['Action']);
  const [presetIndex, setPresetIndex] = useState(0);
  const [isFeatured, setIsFeatured] = useState(true);
  const [addSuccess, setAddSuccess] = useState('');
  const [addError, setAddError] = useState('');

  const [clearedNotice, setClearedNotice] = useState(false);

  const uploadedMovies = items.filter((item) => item.isAdminUpload);
  const hasUploadedMovie = uploadedMovies.length >= 1;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedUser = username.trim().toLowerCase();
    if (!normalizedUser || !password) {
      setLoginError('Please enter admin username and password.');
      return;
    }
    if (normalizedUser === 'parmar' && password === 'chparmar@2007') {
      setLoginError('');
      setUsername('');
      setPassword('');
      onAdminLogin('parmar', rememberMe);
    } else {
      setLoginError('Invalid admin username or password.');
    }
  };

  const toggleGenre = (genre: GenreName) => {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.length > 1
          ? prev.filter((g) => g !== genre)
          : prev
        : [...prev, genre]
    );
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    setVideoFileName(file.name);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '));
    }

    // Read real video duration metadata if browser supports it
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.src = objectUrl;
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        const totalSec = Math.round(probe.duration);
        setDurationSeconds(totalSec);
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.max(1, Math.floor((totalSec % 3600) / 60));
        setDuration(hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`);
      }
    };
  };

  const handlePosterFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPosterFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPosterUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadMovieSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (hasUploadedMovie) {
      setAddError(
        'Admin can upload only 1 movie. Remove the existing uploaded movie first.'
      );
      return;
    }

    const cleanTitle = title.trim();
    const cleanDirector = director.trim() || 'New Movies Studio';
    const cleanSynopsis =
      synopsis.trim() ||
      `${cleanTitle} is now streaming exclusively on New Movies.`;

    if (!cleanTitle) {
      setAddError('Please enter a movie title.');
      return;
    }

    const parsedYear = Number(year) || 2026;
    const parsedRating = Math.min(10, Math.max(1, Number(rating) || 8.5));
    const id = `admin-movie-${Date.now()}`;

    const newItem: MediaItem = {
      id,
      title: cleanTitle,
      type: 'movie',
      year: parsedYear,
      duration: duration.trim() || '2h 15m',
      durationSeconds,
      rating: parsedRating,
      ageRating: 'PG-13',
      genres: selectedGenres,
      language: 'EN',
      subtitles: ['English', 'Gujarati', 'Hindi'],
      director: cleanDirector,
      synopsis: cleanSynopsis,
      posterUrl: posterUrl.trim() || undefined,
      backdropUrl: posterUrl.trim() || undefined,
      videoUrl: videoUrl.trim() || undefined,
      isAdminUpload: true,
      posterTheme: POSTER_PRESETS[presetIndex].theme,
      featured: isFeatured,
      trending: true,
      isNew: true,
      cast: [{ name: cleanDirector, role: 'Director', accentColor: '#F5B932' }],
    };

    onAddItem(newItem);
    setTitle('');
    setDirector('');
    setSynopsis('');
    setPosterUrl('');
    setPosterFileName('');
    setVideoUrl('');
    setVideoFileName('');
    setAddError('');
    setAddSuccess(`"${cleanTitle}" uploaded to New Movies (1 / 1).`);
    window.setTimeout(() => setAddSuccess(''), 3500);
  };

  const handleClear = () => {
    onClearHistory();
    setClearedNotice(true);
    window.setTimeout(() => setClearedNotice(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
      {/* Admin Gate or Active Admin Header */}
      {!isAdmin ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 rounded-2xl bg-[#13161F] border border-white/10 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#F5B932]/15 border border-[#F5B932]/30 text-[#F5B932] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-white tracking-tight">
                  Admin Login
                </h1>
                <p className="text-xs text-[#9CA3AF]">
                  Restricted to New Movies Administrator only
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm text-[#9CA3AF]">
              Sign in with your Admin username and password to upload 1 movie and manage the New Movies catalog.
            </p>

            <form
              onSubmit={handleLoginSubmit}
              className="mt-6 space-y-4"
              noValidate
            >
              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-sm font-medium text-[#E5E7EB] mb-1.5"
                >
                  Admin Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Enter admin username"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0B0D12] border border-white/12 text-white placeholder:text-white/35 text-sm focus:outline-none focus:border-[#F5B932] focus:ring-1 focus:ring-[#F5B932]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#E5E7EB] mb-1.5"
                >
                  Admin Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Enter admin password"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#0B0D12] border border-white/12 text-white placeholder:text-white/35 text-sm focus:outline-none focus:border-[#F5B932] focus:ring-1 focus:ring-[#F5B932]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#9CA3AF] hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm text-[#9CA3AF] cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-[#0B0D12] accent-[#F5B932]"
                />
                <span>Keep admin session signed in</span>
              </label>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12] font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Sign In as Admin</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 rounded-2xl bg-[#13161F] border border-white/8 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Viewer Summary
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              Public visitors can watch movies without signing in.
            </p>
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 pt-2">
              <div className="rounded-xl bg-[#0B0D12] border border-white/8 p-3.5 flex items-center justify-between">
                <span className="text-xs text-[#9CA3AF]">Watchlist</span>
                <span className="font-display font-bold text-white tabular-nums">
                  {watchlistCount}
                </span>
              </div>
              <div className="rounded-xl bg-[#0B0D12] border border-white/8 p-3.5 flex items-center justify-between">
                <span className="text-xs text-[#9CA3AF]">In Progress</span>
                <span className="font-display font-bold text-white tabular-nums">
                  {continueCount}
                </span>
              </div>
              <div className="rounded-xl bg-[#0B0D12] border border-white/8 p-3.5 flex items-center justify-between">
                <span className="text-xs text-[#9CA3AF]">Rated</span>
                <span className="font-display font-bold text-white tabular-nums">
                  {ratingsCount}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Signed-in Admin Header */}
          <div className="rounded-2xl bg-[#13161F] border border-[#F5B932]/30 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F5B932] text-[#0B0D12] flex items-center justify-center font-display text-xl font-extrabold shrink-0">
                {(adminUsername || 'P').slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5B932]">
                  Admin Mode Active
                </p>
                <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                  <span>{adminUsername}</span>
                  <ShieldCheck className="w-5 h-5 text-[#F5B932]" />
                </h1>
                <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
                  Upload Limit: {uploadedMovies.length} / 1 Movie Uploaded
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAdminSignOut}
              className="h-11 px-5 rounded-xl bg-[#1A1E29] hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/30 border border-white/10 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Admin</span>
            </button>
          </div>

          {/* Single-Movie Upload Card (Strict 1 Movie Limit) */}
          <div className="rounded-2xl bg-[#13161F] border border-white/8 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4 mb-6">
              <div className="flex items-center gap-2.5">
                <Upload className="w-5 h-5 text-[#F5B932]" />
                <h2 className="font-display text-lg font-bold text-white">
                  Upload Movie
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#F5B932] tabular-nums">
                {uploadedMovies.length} / 1 Movie Uploaded
              </span>
            </div>

            {addSuccess && (
              <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>{addSuccess}</span>
              </div>
            )}

            {hasUploadedMovie ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F5B932]/10 border border-[#F5B932]/30 text-sm text-[#FDE68A] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-[#F5B932] shrink-0 mt-0.5" />
                  <span>
                    Admin can upload only 1 movie at a time. Remove your uploaded movie below if you want to upload a different movie.
                  </span>
                </div>

                {uploadedMovies.map((uploaded) => (
                  <div
                    key={uploaded.id}
                    className="p-4 rounded-xl bg-[#0B0D12] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#F5B932]">
                        Uploaded Movie (1 / 1)
                      </p>
                      <h3 className="font-display text-base font-bold text-white mt-0.5">
                        {uploaded.title}
                      </h3>
                      <p className="text-xs text-[#9CA3AF] mt-0.5 tabular-nums">
                        {uploaded.year} · {uploaded.duration} · ★{' '}
                        {uploaded.rating.toFixed(1)} ·{' '}
                        {uploaded.genres.join(', ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteItem(uploaded.id)}
                      className="h-10 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-semibold text-red-300 inline-flex items-center gap-2 self-start sm:self-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove Uploaded Movie</span>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <form onSubmit={handleUploadMovieSubmit} className="space-y-5">
                {addError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-200">
                    {addError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="add-title"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      Movie Title *
                    </label>
                    <input
                      id="add-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Gladiator II"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-white text-sm focus:outline-none focus:border-[#F5B932]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="add-director"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      Director
                    </label>
                    <input
                      id="add-director"
                      type="text"
                      value={director}
                      onChange={(e) => setDirector(e.target.value)}
                      placeholder="e.g. Ridley Scott"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-white text-sm focus:outline-none focus:border-[#F5B932]"
                    />
                  </div>
                </div>

                {/* Video File & Poster Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#0B0D12] border border-white/12 p-4">
                    <label className="block text-xs font-medium text-[#D1D5DB] mb-2">
                      Movie Video File (MP4 / WebM)
                    </label>
                    <label className="h-10 px-4 rounded-lg bg-[#181B24] hover:bg-[#232734] border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer">
                      <Video className="w-4 h-4 text-[#F5B932]" />
                      <span>
                        {videoFileName ? 'Change Video File' : 'Choose Video File'}
                      </span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoFileChange}
                        className="sr-only"
                      />
                    </label>
                    {videoFileName && (
                      <p className="mt-2 text-xs text-[#F5B932] truncate">
                        Selected: {videoFileName}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#0B0D12] border border-white/12 p-4">
                    <label className="block text-xs font-medium text-[#D1D5DB] mb-2">
                      Movie Poster Image (Optional)
                    </label>
                    <label className="h-10 px-4 rounded-lg bg-[#181B24] hover:bg-[#232734] border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer">
                      <ImageIcon className="w-4 h-4 text-[#F5B932]" />
                      <span>
                        {posterFileName ? 'Change Poster' : 'Choose Poster Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePosterFileChange}
                        className="sr-only"
                      />
                    </label>
                    {posterFileName && (
                      <p className="mt-2 text-xs text-[#F5B932] truncate">
                        Selected: {posterFileName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="add-year"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      Year
                    </label>
                    <input
                      id="add-year"
                      type="number"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-white text-sm tabular-nums focus:outline-none focus:border-[#F5B932]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="add-duration"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      Duration
                    </label>
                    <input
                      id="add-duration"
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="2h 15m"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-white text-sm focus:outline-none focus:border-[#F5B932]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="add-rating"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      IMDb Score
                    </label>
                    <input
                      id="add-rating"
                      type="number"
                      step="0.1"
                      min="1"
                      max="10"
                      value={rating}
                      onChange={(e) => setRating(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-white text-sm tabular-nums focus:outline-none focus:border-[#F5B932]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#D1D5DB] mb-2">
                    Genres
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {GENRE_CHOICES.map((g) => {
                      const active = selectedGenres.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => toggleGenre(g)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F5B932] text-[#0B0D12] border-[#F5B932]'
                              : 'bg-[#0B0D12] text-[#9CA3AF] border-white/10 hover:text-white'
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                    Fallback Poster Style
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {POSTER_PRESETS.map((preset, idx) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPresetIndex(idx)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                          presetIndex === idx
                            ? 'bg-white text-[#0B0D12] border-white'
                            : 'bg-[#0B0D12] text-[#9CA3AF] border-white/10'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="add-synopsis"
                    className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                  >
                    Synopsis
                  </label>
                  <textarea
                    id="add-synopsis"
                    rows={2}
                    value={synopsis}
                    onChange={(e) => setSynopsis(e.target.value)}
                    placeholder="Short description of the movie..."
                    className="w-full p-3.5 rounded-xl bg-[#0B0D12] border border-white/12 text-white text-sm focus:outline-none focus:border-[#F5B932]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <label className="inline-flex items-center gap-2.5 text-sm text-[#D1D5DB] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#F5B932]"
                    />
                    <span>Show in Hero Spotlight Carousel</span>
                  </label>

                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12] font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload 1 Movie</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Manage Existing Catalog */}
          <div className="rounded-2xl bg-[#13161F] border border-white/8 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/8 pb-4">
              <div className="flex items-center gap-2.5">
                <Film className="w-5 h-5 text-[#F5B932]" />
                <h2 className="font-display text-lg font-bold text-white">
                  Manage Catalog ({items.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={onResetCatalog}
                className="h-9 px-3.5 rounded-lg bg-[#0B0D12] hover:bg-white/5 border border-white/10 text-xs font-medium text-[#9CA3AF] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Defaults</span>
              </button>
            </div>

            <div className="divide-y divide-white/8">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-semibold text-white truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#9CA3AF] tabular-nums">
                      {item.type === 'movie' ? 'Movie' : 'Series'} · {item.year} · ★{' '}
                      {item.rating.toFixed(1)} · {item.genres.join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(item.id)}
                      className={`h-9 px-3 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        item.featured
                          ? 'bg-[#F5B932]/15 text-[#F5B932] border-[#F5B932]/40'
                          : 'bg-[#0B0D12] text-[#9CA3AF] border-white/10 hover:text-white'
                      }`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${item.featured ? 'fill-current' : ''}`}
                      />
                      <span>{item.featured ? 'Featured' : 'Feature'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="w-9 h-9 rounded-lg bg-[#0B0D12] hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 text-[#9CA3AF] hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Playback & Subtitle Preferences (available to all users) */}
      <div className="rounded-2xl bg-[#13161F] border border-white/8 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-white/8 pb-4">
          <User className="w-4 h-4 text-[#F5B932]" />
          <h2 className="font-display text-lg font-bold text-white">
            Playback & Subtitle Preferences
          </h2>
        </div>

        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-white">Streaming Quality</p>
              <p className="text-xs text-[#9CA3AF]">
                Default video resolution when starting a film or episode
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-[#0B0D12] border border-white/8 self-start">
              {(['4K UHD', '1080p', '720p'] as UserPreferences['quality'][]).map(
                (q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({ ...preferences, quality: q })
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                      preferences.quality === q
                        ? 'bg-[#F5B932] text-[#0B0D12]'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {q}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/8 pt-5">
            <div>
              <p className="text-sm font-medium text-white">Default Subtitles</p>
              <p className="text-xs text-[#9CA3AF]">
                Preferred caption language in the video player
              </p>
            </div>
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#0B0D12] border border-white/8 self-start">
              {(
                [
                  'English',
                  'Gujarati',
                  'Hindi',
                  'Off',
                ] as UserPreferences['subtitleLang'][]
              ).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({ ...preferences, subtitleLang: lang })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    preferences.subtitleLang === lang
                      ? 'bg-[#F5B932] text-[#0B0D12]'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/8 pt-5">
            <div>
              <p className="text-sm font-medium text-white">
                Continue Watching History
              </p>
              <p className="text-xs text-[#9CA3AF]">
                Reset saved playback progress across all titles
              </p>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="h-10 px-4 rounded-xl bg-[#1A1E29] hover:bg-[#232836] border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 self-start cursor-pointer"
            >
              {clearedNotice ? (
                <>
                  <Check className="w-4 h-4 text-[#F5B932]" />
                  <span>History Cleared</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4 text-[#F5B932]" />
                  <span>Clear Progress</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
