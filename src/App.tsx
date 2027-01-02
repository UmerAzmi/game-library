import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Star,
  X,
  Gamepad2,
  AppWindow,
  Layers,
  Globe,
  Sparkles,
  Play,
  ArrowUpRight,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CATALOG_ITEMS, OWNER } from './data/catalog';
import { Header } from './components/Header';
import { ItemCard } from './components/ItemCard';
import { GitHubIcon } from './components/GitHubIcon';
import { SortMenu, type SortOption } from './components/SortMenu';
import { ToastStack, type ToastMessage, type ToastTone } from './components/Toast';
import type { CatalogItem, LibraryPrefs } from './types';

const loadDetailsModal = () => import('./components/DetailsModal');
const DetailsModal = lazy(() =>
  loadDetailsModal().then((mod) => ({ default: mod.DetailsModal }))
);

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
      lastPlayed:
        parsed.lastPlayed && typeof parsed.lastPlayed === 'object' ? parsed.lastPlayed : {},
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
  if (diffMs < 60000) return 'Just played';
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

function formatCount(n: number): string {
  return String(n).padStart(2, '0');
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
  const [detailsItem, setDetailsItem] = useState<CatalogItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const gridSpotRef = useRef<HTMLDivElement>(null);
  const moodRef = useRef<HTMLDivElement>(null);

  const pushToast = useCallback((text: string, tone: ToastTone = 'info') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme attribute and meta theme-color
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
      // Ignore storage errors for theme preference
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#07090e' : '#f4f6fa');
    }
  }, [theme]);

  // Passive cursor spotlight for background grid (zero React re-renders)
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      nextX = event.clientX;
      nextY = event.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          const root = document.documentElement;
          root.style.setProperty('--cursor-x', `${nextX}px`);
          root.style.setProperty('--cursor-y', `${nextY}px`);
          gridSpotRef.current?.setAttribute('data-active', 'true');
        });
      }
    };

    const handleLeave = () => {
      gridSpotRef.current?.setAttribute('data-active', 'false');
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  // Keyboard shortcuts: "/" or Cmd/Ctrl+K focuses search, Esc clears when focused
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (event.key === '/' && !isInput && !detailsItem) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailsItem]);

  // Support deep link hash such as #play=blind-buzzer by launching directly
  useEffect(() => {
    const applyHash = () => {
      const match = window.location.hash.match(/^#play=([a-z0-9-]+)$/i);
      if (!match) return;
      const found = CATALOG_ITEMS.find((item) => item.id === match[1]);
      if (found) window.location.assign(found.liveUrl);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const handleHoverAccent = useCallback((rgb: string | null) => {
    const el = moodRef.current;
    if (!el) return;
    if (rgb) {
      el.style.setProperty('--mood-rgb', rgb);
      el.style.setProperty('--mood-opacity', '1');
    } else {
      el.style.setProperty('--mood-opacity', '0');
    }
  }, []);

  const handlePreloadDetails = useCallback(() => {
    void loadDetailsModal();
  }, []);

  const handleToggleTheme = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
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
    },
    [theme]
  );

  const handlePlay = useCallback((item: CatalogItem) => {
    setPrefs((prev) => {
      const next: LibraryPrefs = {
        ...prev,
        lastPlayed: {
          ...prev.lastPlayed,
          [item.id]: new Date().toISOString(),
        },
      };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // Proceed with launch even if storage is unavailable
      }
      return next;
    });

    window.location.assign(item.liveUrl);
  }, []);

  // Optimistic toggle with rollback if localStorage persistence fails
  const handleToggleFavorite = useCallback(
    (id: string) => {
      const target = CATALOG_ITEMS.find((i) => i.id === id);
      const snapshot = prefs;
      const exists = prefs.favorites.includes(id);
      const next: LibraryPrefs = {
        ...prefs,
        favorites: exists
          ? prefs.favorites.filter((fav) => fav !== id)
          : [...prefs.favorites, id],
      };

      setPrefs(next);
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
        if (target) {
          pushToast(
            exists
              ? `Removed ${target.shortTitle} from favorites`
              : `Added ${target.shortTitle} to favorites`,
            exists ? 'info' : 'success'
          );
        }
      } catch {
        setPrefs(snapshot);
        pushToast('Could not save favorite on this device', 'error');
      }
    },
    [prefs, pushToast]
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

  const lastPlayedItem = useMemo(() => {
    let best: { item: CatalogItem; ts: number } | null = null;
    for (const item of CATALOG_ITEMS) {
      const iso = prefs.lastPlayed[item.id];
      if (!iso) continue;
      const ts = Date.parse(iso);
      if (Number.isNaN(ts)) continue;
      if (!best || ts > best.ts) {
        best = { item, ts };
      }
    }
    return best?.item ?? null;
  }, [prefs.lastPlayed]);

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
    <MotionConfig reducedMotion="user">
      <div className="subtle-grid flex min-h-screen flex-col">
        {/* Interactive ambient layers (GPU-composited, zero re-renders) */}
        <div ref={gridSpotRef} aria-hidden="true" className="grid-spotlight" data-active="false" />
        <div ref={moodRef} aria-hidden="true" className="ambient-mood" />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Header
            theme={theme}
            onToggleTheme={handleToggleTheme}
            totalCount={CATALOG_ITEMS.length}
          />

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
            {/* Hero */}
            <section className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div
                aria-hidden="true"
                className="hero-aura pointer-events-none absolute -top-12 left-1/3 -z-10 h-48 w-80 rounded-full bg-accent/15 blur-3xl"
              />
              <span
                aria-hidden="true"
                className="hero-watermark pointer-events-none absolute -top-8 right-0 -z-10 hidden select-none font-display text-[132px] font-bold uppercase lg:block xl:text-[156px]"
              >
                PLAY
              </span>

              <div className="max-w-2xl">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent"
                >
                  <Sparkles className="h-3 w-3" />
                  Playable Hub
                </motion.p>

                <div className="mt-3 overflow-hidden">
                  <motion.h1
                    initial={{ opacity: 0, y: '100%' }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-4xl font-bold tracking-tight text-fg sm:text-5xl lg:text-[3.4rem]"
                  >
                    Games &amp; Apps
                  </motion.h1>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-3 text-sm leading-relaxed text-muted sm:text-base"
                >
                  A curated shelf of browser games and apps, ready to launch straight from one place.
                </motion.p>

                {/* Minimal studio telemetry strip */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: 0.17, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-card/75 px-2.5 py-1 tabular-nums">
                    <span className="font-bold text-fg">{formatCount(counts.all)}</span> Titles
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-card/75 px-2.5 py-1 tabular-nums">
                    <span className="font-bold text-fg">{formatCount(counts.game)}</span> Games
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-card/75 px-2.5 py-1 tabular-nums">
                    <span className="font-bold text-fg">{formatCount(counts.app)}</span> {counts.app === 1 ? 'App' : 'Apps'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-card/75 px-2.5 py-1">
                    Direct Launch
                  </span>
                </motion.div>
              </div>

              {/* Continue Playing pill (shown only when user has a played history) */}
              {lastPlayedItem && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.36, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => handlePlay(lastPlayedItem)}
                  className="group flex items-center gap-3 self-start rounded-2xl border border-line bg-card/88 p-2.5 pr-4 text-left shadow-card backdrop-blur-md transition-colors hover:border-line-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 lg:self-end"
                >
                  <img
                    src={lastPlayedItem.icon}
                    alt={`${lastPlayedItem.title} icon`}
                    width={40}
                    height={40}
                    decoding="async"
                    className="icon-frame h-10 w-10 shrink-0 rounded-xl border object-cover"
                  />
                  <div className="min-w-0 leading-tight">
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                      Continue
                    </span>
                    <span className="block truncate text-xs font-bold text-fg">
                      {lastPlayedItem.shortTitle}
                    </span>
                  </div>
                  <span
                    className="ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-elevated text-fg transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  >
                    <Play className="h-3 w-3 fill-current" />
                  </span>
                </motion.button>
              )}
            </section>

            {/* Controls: Segmented Filter Tabs + Search + Sort */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                      className={`relative inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 sm:min-h-0 ${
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
                          className={`inline-flex min-w-[20px] justify-center overflow-hidden rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums transition-colors ${
                            isActive ? 'bg-accent/20 text-accent' : 'bg-surface text-muted'
                          }`}
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                              key={tab.count}
                              initial={{ y: -8, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: 8, opacity: 0 }}
                              transition={{ duration: 0.16 }}
                            >
                              {tab.count}
                            </motion.span>
                          </AnimatePresence>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64 sm:flex-none">
                  <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        if (query) {
                          setQuery('');
                        } else {
                          e.currentTarget.blur();
                        }
                      }
                    }}
                    placeholder="Search games or apps..."
                    aria-label="Search games or apps"
                    className="h-[42px] w-full rounded-xl border border-line bg-card/90 pl-9 pr-10 text-base text-fg backdrop-blur-md transition-colors placeholder:text-muted/80 hover:border-line-strong focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20 sm:h-[38px] sm:text-sm"
                  />
                  <div className="pointer-events-none absolute inset-y-0 right-2.5 z-10 flex items-center">
                    <AnimatePresence mode="wait" initial={false}>
                      {query ? (
                        <motion.button
                          key="clear-btn"
                          type="button"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          onClick={() => {
                            setQuery('');
                            searchInputRef.current?.focus();
                          }}
                          className="pointer-events-auto inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
                          aria-label="Clear search"
                        >
                          <X className="h-3.5 w-3.5" />
                        </motion.button>
                      ) : (
                        <motion.kbd
                          key="shortcut-hint"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          aria-hidden="true"
                          className="hidden rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted sm:inline-flex"
                        >
                          /
                        </motion.kbd>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <SortMenu value={sortBy} onChange={setSortBy} />
              </div>
            </motion.section>

            {/* Grid */}
            <section className="mt-6" aria-label="Library titles">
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
                        onPreloadDetails={handlePreloadDetails}
                        onToggleFavorite={handleToggleFavorite}
                        onHoverAccent={handleHoverAccent}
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
                    transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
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
                    className="mt-5 rounded-xl border border-line bg-elevated px-4 py-2 text-xs font-semibold text-fg transition-colors hover:border-accent/40 hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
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
              <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <p>
                  Built by <span className="font-semibold text-fg">{OWNER.name}</span>
                </p>
                <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-line-strong sm:inline-block" />
                <p className="hidden items-center gap-1.5 font-mono text-[10px] text-muted/80 sm:inline-flex">
                  <kbd className="rounded border border-line bg-surface px-1 py-0.5 text-[10px] text-fg/80">/</kbd>
                  search
                  <kbd className="ml-1 rounded border border-line bg-surface px-1 py-0.5 text-[10px] text-fg/80">Esc</kbd>
                  close
                </p>
              </div>
              <div className="flex items-center gap-4">
                <a
                  href={OWNER.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 rounded-md"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Portfolio
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
                <a
                  href={OWNER.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 rounded-md"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  GitHub
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              </div>
            </div>
          </footer>
        </div>

        {/* Code-split Modal */}
        <Suspense fallback={null}>
          <AnimatePresence>
            {detailsItem && (
              <DetailsModal
                key={detailsItem.id}
                item={detailsItem}
                onClose={() => setDetailsItem(null)}
                onPlay={handlePlay}
                onCopied={(title) => pushToast(`Copied ${title} link`, 'success')}
                onCopyError={() => pushToast('Could not copy link to clipboard', 'error')}
              />
            )}
          </AnimatePresence>
        </Suspense>

        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}

export default App;
