import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Star, X, Gamepad2, AppWindow, Layers, Globe } from 'lucide-react';
import { GitHubIcon } from './components/GitHubIcon';
import { AnimatePresence } from 'motion/react';
import { CATALOG_ITEMS, OWNER } from './data/catalog';
import { Header } from './components/Header';
import { ItemCard } from './components/ItemCard';
import { EmbeddedPlayer } from './components/EmbeddedPlayer';
import { DetailsModal } from './components/DetailsModal';
import type { CatalogItem, LibraryPrefs } from './types';

type FilterTab = 'all' | 'game' | 'app' | 'favorites';

const THEME_KEY = 'ua-library-theme';
const PREFS_KEY = 'ua-library-prefs';

function loadPrefs(): LibraryPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { favorites: [], lastPlayed: {} };
    const parsed = JSON.parse(raw) as Partial<LibraryPrefs>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      lastPlayed: parsed.lastPlayed && typeof parsed.lastPlayed === 'object' ? parsed.lastPlayed : {},
    };
  } catch {
    return { favorites: [], lastPlayed: {} };
  }
}

function formatLastPlayed(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just played';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [prefs, setPrefs] = useState<LibraryPrefs>(loadPrefs);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [playingItem, setPlayingItem] = useState<CatalogItem | null>(null);
  const [detailsItem, setDetailsItem] = useState<CatalogItem | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#06080b' : '#f1f3f7');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  // Support deep link hash such as #play=blind-buzzer
  useEffect(() => {
    const applyHash = () => {
      const match = window.location.hash.match(/^#play=([a-z0-9-]+)$/i);
      if (!match) return;
      const found = CATALOG_ITEMS.find((item) => item.id === match[1]);
      if (found) setPlayingItem(found);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const handleToggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.style.setProperty('--theme-x', `${x}px`);
      root.style.setProperty('--theme-y', `${y}px`);
      root.style.setProperty('--theme-r', `${maxRadius}px`);
      root.setAttribute('data-theme-transition', 'true');
      const transition = doc.startViewTransition(() => {
        setTheme(nextTheme);
      });
      transition.finished.finally(() => {
        root.removeAttribute('data-theme-transition');
      });
    } else {
      setTheme(nextTheme);
    }
  };

  const handlePlay = useCallback((item: CatalogItem) => {
    setPrefs((prev) => ({
      ...prev,
      lastPlayed: {
        ...prev.lastPlayed,
        [item.id]: new Date().toISOString(),
      },
    }));

    if (item.embeddable) {
      setPlayingItem(item);
      window.history.replaceState(null, '', `#play=${item.id}`);
    } else {
      window.open(item.liveUrl, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const handleClosePlayer = useCallback(() => {
    setPlayingItem(null);
    if (window.location.hash.startsWith('#play=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    setPrefs((prev) => {
      const exists = prev.favorites.includes(id);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((fav) => fav !== id)
          : [...prev.favorites, id],
      };
    });
  }, []);

  const counts = useMemo(() => {
    const games = CATALOG_ITEMS.filter((i) => i.kind === 'game').length;
    const apps = CATALOG_ITEMS.filter((i) => i.kind === 'app').length;
    const favorites = prefs.favorites.filter((id) =>
      CATALOG_ITEMS.some((item) => item.id === id)
    ).length;
    return {
      all: CATALOG_ITEMS.length,
      game: games,
      app: apps,
      favorites,
    };
  }, [prefs.favorites]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (activeTab === 'game' && item.kind !== 'game') return false;
      if (activeTab === 'app' && item.kind !== 'app') return false;
      if (activeTab === 'favorites' && !prefs.favorites.includes(item.id)) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.shortTitle,
        item.tagline,
        item.description,
        item.category,
        item.players,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeTab, query, prefs.favorites]);

  const tabs: { id: FilterTab; label: string; count: number; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All', count: counts.all, icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'game', label: 'Games', count: counts.game, icon: <Gamepad2 className="h-3.5 w-3.5" /> },
    { id: 'app', label: 'Apps', count: counts.app, icon: <AppWindow className="h-3.5 w-3.5" /> },
    { id: 'favorites', label: 'Favorites', count: counts.favorites, icon: <Star className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="subtle-grid flex min-h-screen flex-col">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        totalCount={CATALOG_ITEMS.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        {/* Hero */}
        <section className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Playable Hub
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl">
            Games &amp; Apps
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Every game and app built by {OWNER.name}, attached in one place. Launch anything right
            here or open it standalone to install offline.
          </p>
        </section>

        {/* Controls: Search + Filter tabs */}
        <section className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter library">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'border-indigo-500/50 bg-indigo-500/15 text-fg shadow-sm'
                      : 'border-line bg-card/80 text-muted hover:bg-elevated hover:text-fg'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                      isActive ? 'bg-indigo-500/25 text-indigo-300' : 'bg-surface text-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search games or apps..."
              aria-label="Search games or apps"
              className="w-full rounded-xl border border-line bg-card py-2 pl-9 pr-8 text-sm text-fg placeholder:text-muted/80 focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted hover:text-fg"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Grid */}
        <section className="mt-6">
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, idx) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    index={idx}
                    isFavorite={prefs.favorites.includes(item.id)}
                    lastPlayedLabel={formatLastPlayed(prefs.lastPlayed[item.id])}
                    onPlay={handlePlay}
                    onDetails={setDetailsItem}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-card/50 px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface text-muted">
                {activeTab === 'app' ? (
                  <AppWindow className="h-6 w-6" />
                ) : activeTab === 'favorites' ? (
                  <Star className="h-6 w-6" />
                ) : (
                  <Search className="h-6 w-6" />
                )}
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-fg">
                {activeTab === 'app' && !query
                  ? 'No apps added yet'
                  : activeTab === 'favorites' && !query
                    ? 'No favorites yet'
                    : 'No matching titles'}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-muted">
                {activeTab === 'app' && !query
                  ? 'Apps added to src/data/catalog.ts will show up right here automatically.'
                  : activeTab === 'favorites' && !query
                    ? 'Tap the star icon on any game or app card to pin it here.'
                    : 'Try clearing your search or switching to a different filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveTab('all');
                }}
                className="mt-5 rounded-xl border border-line bg-elevated px-4 py-2 text-xs font-semibold text-fg transition-colors hover:bg-surface"
              >
                Show all titles
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-line/70 bg-backdrop/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:px-6">
          <p>
            Built by <span className="font-semibold text-fg">{OWNER.name}</span> - New games and
            apps live in{' '}
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] text-fg/85">
              src/data/catalog.ts
            </code>
          </p>
          <div className="flex items-center gap-4">
            <a
              href={OWNER.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-fg"
            >
              <Globe className="h-3.5 w-3.5" />
              Portfolio
            </a>
            <a
              href={OWNER.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-fg"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Modals / Overlays */}
      <AnimatePresence>
        {detailsItem && (
          <DetailsModal
            item={detailsItem}
            onClose={() => setDetailsItem(null)}
            onPlay={handlePlay}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {playingItem && (
          <EmbeddedPlayer item={playingItem} onClose={handleClosePlayer} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
