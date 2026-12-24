import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, Star, X, Gamepad2, AppWindow, Layers, Globe, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATALOG_ITEMS, OWNER } from './data/catalog';
import { Header } from './components/Header';
import { ItemCard } from './components/ItemCard';
import { EmbeddedPlayer } from './components/EmbeddedPlayer';
import { DetailsModal } from './components/DetailsModal';
import { GitHubIcon } from './components/GitHubIcon';
import { SortMenu, type SortOption } from './components/SortMenu';
import { ToastStack, type ToastMessage, type ToastTone } from './components/Toast';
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
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [query, setQuery] = useState('');
  const [playingItem, setPlayingItem] = useState<CatalogItem | null>(null);
  const [detailsItem, setDetailsItem] = useState<CatalogItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((text: string, tone: ToastTone = 'info') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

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
      metaTheme.setAttribute('content', theme === 'dark' ? '#07090e' : '#f4f6fa');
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

  const handleToggleFavorite = useCallback(
    (id: string) => {
      const target = CATALOG_ITEMS.find((i) => i.id === id);
      setPrefs((prev) => {
        const exists = prev.favorites.includes(id);
        if (target) {
          pushToast(
            exists
              ? `Removed ${target.shortTitle} from favorites`
              : `Added ${target.shortTitle} to favorites`,
            exists ? 'info' : 'success'
          );
        }
        return {
          ...prev,
          favorites: exists
            ? prev.favorites.filter((fav) => fav !== id)
            : [...prev.favorites, id],
        };
      });
    },
    [pushToast]
  );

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
    const list = CATALOG_ITEMS.filter((item) => {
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

    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'recent') {
      return [...list].sort((a, b) => {
        const ta = prefs.lastPlayed[a.id] ? Date.parse(prefs.lastPlayed[a.id]) : 0;
        const tb = prefs.lastPlayed[b.id] ? Date.parse(prefs.lastPlayed[b.id]) : 0;
        return tb - ta;
      });
    }
    if (sortBy === 'favorites') {
      return [...list].sort((a, b) => {
        const fa = prefs.favorites.includes(a.id) ? 1 : 0;
        const fb = prefs.favorites.includes(b.id) ? 1 : 0;
        return fb - fa;
      });
    }
    return list;
  }, [activeTab, query, sortBy, prefs.favorites, prefs.lastPlayed]);

  const tabs: { id: FilterTab; label: string; count: number; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All', count: counts.all, icon: <Layers className="h-3.5 w-3.5" /> },
    { id: 'game', label: 'Games', count: counts.game, icon: <Gamepad2 className="h-3.5 w-3.5" /> },
    { id: 'app', label: 'Apps', count: counts.app, icon: <AppWindow className="h-3.5 w-3.5" /> },
    { id: 'favorites', label: 'Favorites', count: counts.favorites, icon: <Star className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="subtle-grid flex min-h-screen flex-col">
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          theme={theme}
          onToggleTheme={handleToggleTheme}
          totalCount={CATALOG_ITEMS.length}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
          {/* Hero */}
          <section className="relative max-w-2xl">
            <div
              aria-hidden="true"
              className="hero-aura pointer-events-none absolute -top-10 left-1/3 -z-10 h-44 w-72 rounded-full bg-accent/15 blur-3xl"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent"
            >
              <Sparkles className="h-3 w-3" />
              Playable Hub
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 font-display text-3xl font-bold tracking-tight text-fg sm:text-5xl"
            >
              Games &amp; Apps
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 text-sm leading-relaxed text-muted sm:text-base"
            >
              A curated shelf of browser games and apps. Launch anything right here or open it
              standalone to install offline.
            </motion.p>
          </section>

          {/* Controls: Segmented Filter Tabs + Search + Sort */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3 sm:mt-10 lg:flex-row lg:items-center lg:justify-between"
          >
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-line bg-card/85 p-1 backdrop-blur-md"
              role="tablist"
              aria-label="Filter library"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${
                      isActive ? 'text-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeFilterPill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-xl border border-accent/35 bg-accent/15 shadow-sm"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      {tab.icon}
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                          isActive ? 'bg-accent/20 text-accent' : 'bg-surface text-muted'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search games or apps..."
                  aria-label="Search games or apps"
                  className="h-[38px] w-full rounded-xl border border-line bg-card/90 pl-9 pr-8 text-sm text-fg backdrop-blur-md transition-colors placeholder:text-muted/80 hover:border-line-strong focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
                <AnimatePresence>
                  {query && (
                    <motion.button
                      type="button"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => setQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted hover:bg-surface hover:text-fg"
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              <SortMenu value={sortBy} onChange={setSortBy} />
            </div>
          </motion.section>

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
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line-strong/70 bg-card/55 px-6 py-16 text-center backdrop-blur-sm"
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface text-accent shadow-sm"
                >
                  {activeTab === 'app' ? (
                    <AppWindow className="h-6 w-6" />
                  ) : activeTab === 'favorites' ? (
                    <Star className="h-6 w-6 text-amber-400" />
                  ) : (
                    <Search className="h-6 w-6" />
                  )}
                </motion.div>
                <h2 className="mt-4 font-display text-lg font-bold text-fg">
                  {activeTab === 'app' && !query
                    ? 'No apps added yet'
                    : activeTab === 'favorites' && !query
                      ? 'No favorites yet'
                      : 'No matching titles'}
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-muted">
                  {activeTab === 'app' && !query
                    ? 'New apps will appear right here as soon as they are published to the library.'
                    : activeTab === 'favorites' && !query
                      ? 'Tap the star icon on any game or app card to pin it here for quick access.'
                      : 'Try clearing your search or switching to a different filter.'}
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setQuery('');
                    setActiveTab('all');
                    setSortBy('default');
                  }}
                  className="mt-5 rounded-xl border border-line bg-elevated px-4 py-2 text-xs font-semibold text-fg transition-colors hover:border-accent/40 hover:bg-surface"
                >
                  Show all titles
                </motion.button>
              </motion.div>
            )}
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-line/70 bg-backdrop/75 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:px-6">
            <p>
              Built by <span className="font-semibold text-fg">{OWNER.name}</span>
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
      </div>

      {/* Modals / Overlays */}
      <AnimatePresence>
        {detailsItem && (
          <DetailsModal
            item={detailsItem}
            onClose={() => setDetailsItem(null)}
            onPlay={handlePlay}
            onCopied={(title) => pushToast(`Copied ${title} link`, 'success')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {playingItem && (
          <EmbeddedPlayer
            item={playingItem}
            onClose={handleClosePlayer}
            onReloaded={(title) => pushToast(`Reloading ${title}...`, 'info')}
          />
        )}
      </AnimatePresence>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
