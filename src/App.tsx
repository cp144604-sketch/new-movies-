import { useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
import { DetailView } from './components/DetailView';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { SearchView } from './components/SearchView';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { WatchlistView } from './components/WatchlistView';
import { CATALOG_ITEMS, DEFAULT_CONTINUE_WATCHING } from './data/catalog';
import {
  AppTab,
  ContinueWatchingEntry,
  GenreName,
  MediaItem,
  TypeFilter,
  UserPreferences,
} from './types/movie';

const STORAGE_KEYS = {
  ADMIN_SESSION: 'new_movies_admin_user',
  CATALOG: 'new_movies_catalog',
  WATCHLIST: 'new_movies_watchlist',
  RATINGS: 'new_movies_ratings',
  CONTINUE: 'new_movies_continue',
  PREFS: 'new_movies_prefs',
};

const DEFAULT_PREFS: UserPreferences = {
  quality: '4K UHD',
  subtitleLang: 'English',
  autoplayNext: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Admin-only authentication (public viewers browse and watch freely)
  const [adminUser, setAdminUser] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch {
      return null;
    }
  });

  const [catalogItems, setCatalogItems] = useState<MediaItem[]>(() =>
    readStorage<MediaItem[]>(STORAGE_KEYS.CATALOG, CATALOG_ITEMS)
  );

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [genreFilter, setGenreFilter] = useState<GenreName | 'All'>('All');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  const [playerState, setPlayerState] = useState<{
    item: MediaItem;
    startAtSeconds: number;
    episodeNumber?: number;
    isTrailer: boolean;
  } | null>(null);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WATCHLIST, [
      'the-dark-knight',
      'interstellar',
    ])
  );

  const [userRatings, setUserRatings] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(STORAGE_KEYS.RATINGS, {})
  );

  const [continueWatching, setContinueWatching] = useState<
    ContinueWatchingEntry[]
  >(() =>
    readStorage<ContinueWatchingEntry[]>(
      STORAGE_KEYS.CONTINUE,
      DEFAULT_CONTINUE_WATCHING
    )
  );

  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(STORAGE_KEYS.PREFS, DEFAULT_PREFS)
  );

  useEffect(() => {
    try {
      const serializableCatalog = catalogItems.map((item) => ({
        ...item,
        videoUrl: item.videoUrl?.startsWith('blob:') ? undefined : item.videoUrl,
      }));
      window.localStorage.setItem(
        STORAGE_KEYS.CATALOG,
        JSON.stringify(serializableCatalog)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [catalogItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.WATCHLIST,
        JSON.stringify(watchlistIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [watchlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.RATINGS,
        JSON.stringify(userRatings)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [userRatings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.CONTINUE,
        JSON.stringify(continueWatching)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [continueWatching]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.PREFS,
        JSON.stringify(preferences)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  const handleAdminLogin = (username: string, remember: boolean) => {
    setAdminUser(username);
    if (remember) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, username);
      } catch {
        // Ignore storage errors
      }
    }
  };

  const handleAdminSignOut = () => {
    setAdminUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch {
      // Ignore storage errors
    }
  };

  const handleAdminAction = () => {
    if (adminUser) {
      handleAdminSignOut();
    } else {
      setSelectedMedia(null);
      setActiveTab('account');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddItem = (newItem: MediaItem) => {
    setCatalogItems((prev) => {
      if (newItem.isAdminUpload && prev.some((m) => m.isAdminUpload)) {
        return prev;
      }
      return [newItem, ...prev];
    });
  };

  const handleToggleFeatured = (id: string) => {
    setCatalogItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, featured: !m.featured } : m))
    );
  };

  const handleDeleteItem = (id: string) => {
    setCatalogItems((prev) => prev.filter((m) => m.id !== id));
    setWatchlistIds((prev) => prev.filter((w) => w !== id));
    setContinueWatching((prev) => prev.filter((c) => c.mediaId !== id));
    if (selectedMedia?.id === id) {
      setSelectedMedia(null);
    }
  };

  const handleResetCatalog = () => {
    setCatalogItems(CATALOG_ITEMS);
  };

  const handleToggleWatchlist = (id: string) => {
    setWatchlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRateMedia = (mediaId: string, stars: number) => {
    setUserRatings((prev) => ({ ...prev, [mediaId]: stars }));
  };

  const handleOpenPlayer = (
    item: MediaItem,
    startAtSeconds = 0,
    episodeNumber?: number,
    isTrailer = false
  ) => {
    setPlayerState({
      item,
      startAtSeconds,
      episodeNumber,
      isTrailer,
    });
  };

  const handleClosePlayer = (
    watchedSeconds: number,
    durationSeconds: number,
    episodeNumber?: number
  ) => {
    if (playerState && !playerState.isTrailer && watchedSeconds > 5) {
      const progressPercent = Math.min(
        98,
        Math.max(4, Math.round((watchedSeconds / durationSeconds) * 100))
      );
      const remainingMin = Math.max(
        1,
        Math.round((durationSeconds - watchedSeconds) / 60)
      );
      const remainingLabel =
        remainingMin >= 60
          ? `-${Math.floor(remainingMin / 60)}h ${remainingMin % 60}m left`
          : `-${remainingMin}m left`;

      const updatedEntry: ContinueWatchingEntry = {
        mediaId: playerState.item.id,
        progressPercent,
        remainingLabel,
        currentTimeSeconds: watchedSeconds,
        episodeNumber,
        updatedAt: Date.now(),
      };

      setContinueWatching((prev) => [
        updatedEntry,
        ...prev.filter((e) => e.mediaId !== playerState.item.id),
      ]);
    }
    setPlayerState(null);
  };

  const handleSelectTab = (tab: AppTab) => {
    setSelectedMedia(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F4F5F7] flex flex-col">
      {!selectedMedia && (
        <Navbar
          activeTab={activeTab}
          isAdmin={Boolean(adminUser)}
          onSelectTab={handleSelectTab}
          onAdminAction={handleAdminAction}
        />
      )}

      <main className="flex-1 pb-20 md:pb-12">
        {selectedMedia ? (
          <DetailView
            item={selectedMedia}
            allItems={catalogItems}
            watchlistIds={watchlistIds}
            userRating={userRatings[selectedMedia.id] || 0}
            onRate={handleRateMedia}
            onToggleWatchlist={handleToggleWatchlist}
            onBack={() => setSelectedMedia(null)}
            onSelectMedia={(m) => {
              setSelectedMedia(m);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPlay={handleOpenPlayer}
          />
        ) : activeTab === 'home' || activeTab === 'browse' ? (
          <HomeView
            items={catalogItems}
            continueWatching={continueWatching}
            watchlistIds={watchlistIds}
            typeFilter={typeFilter}
            genreFilter={genreFilter}
            onChangeTypeFilter={setTypeFilter}
            onChangeGenreFilter={setGenreFilter}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectMedia={(m) => {
              setSelectedMedia(m);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPlayMedia={handleOpenPlayer}
            isBrowseMode={activeTab === 'browse'}
          />
        ) : activeTab === 'search' ? (
          <SearchView
            items={catalogItems}
            watchlistIds={watchlistIds}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectMedia={(m) => {
              setSelectedMedia(m);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPlayMedia={(m) => handleOpenPlayer(m)}
          />
        ) : activeTab === 'watchlist' ? (
          <WatchlistView
            items={catalogItems}
            watchlistIds={watchlistIds}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectMedia={(m) => {
              setSelectedMedia(m);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPlayMedia={(m) => handleOpenPlayer(m)}
            onBrowseCatalog={() => handleSelectTab('browse')}
          />
        ) : (
          <AdminView
            isAdmin={Boolean(adminUser)}
            adminUsername={adminUser}
            items={catalogItems}
            watchlistCount={watchlistIds.length}
            continueCount={continueWatching.length}
            ratingsCount={Object.keys(userRatings).length}
            preferences={preferences}
            onAdminLogin={handleAdminLogin}
            onAdminSignOut={handleAdminSignOut}
            onAddItem={handleAddItem}
            onToggleFeatured={handleToggleFeatured}
            onDeleteItem={handleDeleteItem}
            onResetCatalog={handleResetCatalog}
            onUpdatePreferences={setPreferences}
            onClearHistory={() => setContinueWatching([])}
          />
        )}
      </main>

      {!selectedMedia && (
        <footer className="hidden md:block border-t border-white/8 py-6 px-6 lg:px-10 text-xs text-[#9CA3AF]">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span>New Movies · Curated Cinema Streaming</span>
            <span>
              {adminUser ? `Admin: ${adminUser}` : 'Public Screening Room'}
            </span>
          </div>
        </footer>
      )}

      {playerState && (
        <VideoPlayerModal
          item={playerState.item}
          initialTimeSeconds={playerState.startAtSeconds}
          episodeNumber={playerState.episodeNumber}
          isTrailer={playerState.isTrailer}
          preferences={preferences}
          onClose={handleClosePlayer}
        />
      )}
    </div>
  );
}
