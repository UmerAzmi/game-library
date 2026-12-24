import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  RotateCw,
  ExternalLink,
  Maximize2,
  Minimize2,
  AlertTriangle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GitHubIcon } from './GitHubIcon';
import { Tooltip } from './Tooltip';
import type { CatalogItem } from '../types';

interface EmbeddedPlayerProps {
  item: CatalogItem;
  onClose: () => void;
  onReloaded: (title: string) => void;
}

export function EmbeddedPlayer({ item, onClose, onReloaded }: EmbeddedPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setLoadTimedOut(false);

    const timeout = window.setTimeout(() => {
      setLoadTimedOut(true);
    }, 10000);

    return () => window.clearTimeout(timeout);
  }, [item.id, reloadKey]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };

    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [onClose]);

  const handleReload = () => {
    setSpinCount((c) => c + 1);
    setReloadKey((k) => k + 1);
    onReloaded(item.shortTitle);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable on some mobile browsers
    }
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col bg-[#06080d]"
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${item.title}`}
    >
      {/* Top control bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0a0e16]/95 px-3 py-2.5 backdrop-blur-xl sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Tooltip label="Back (Esc)" side="bottom">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onClose}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Library</span>
            </motion.button>
          </Tooltip>

          <img
            src={item.icon}
            alt=""
            className="h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover"
          />

          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-sm font-bold text-white">
              {item.shortTitle}
            </p>
            <p className="hidden items-center gap-1.5 truncate font-mono text-[10px] text-slate-400 sm:flex">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: isLoading ? '#fbbf24' : item.accentHex }}
              />
              {isLoading ? 'Connecting...' : 'Live session'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Tooltip label="Reload" side="bottom">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={handleReload}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Reload game"
            >
              <motion.span
                animate={{ rotate: spinCount * 360 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex"
              >
                <RotateCw className="h-4 w-4" />
              </motion.span>
            </motion.button>
          </Tooltip>

          <Tooltip label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'} side="bottom">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={toggleFullscreen}
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </motion.button>
          </Tooltip>

          <Tooltip label="GitHub repo" side="bottom">
            <motion.a
              whileTap={{ scale: 0.9 }}
              href={item.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
              aria-label="View GitHub repo"
            >
              <GitHubIcon className="h-4 w-4" />
            </motion.a>
          </Tooltip>

          <Tooltip label="Open standalone PWA" side="bottom">
            <motion.a
              whileTap={{ scale: 0.95 }}
              href={item.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="play-btn-sheen relative inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-xl px-3 text-xs font-bold text-[#05080b] transition-all hover:brightness-110"
              style={{ backgroundColor: item.accentHex }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Standalone</span>
            </motion.a>
          </Tooltip>
        </div>
      </div>

      {/* Embedded frame area */}
      <div className="relative flex-1 bg-[#06080d]">
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-[#06080d] px-6 text-center"
            >
              {loadTimedOut ? (
                <div className="flex max-w-sm flex-col items-center gap-3 rounded-3xl border border-white/10 bg-[#0d121c] p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
                    <AlertTriangle className="h-6 w-6" />
                  </span>
                  <h3 className="font-display text-base font-bold text-white">
                    Taking longer than expected
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400">
                    Check your connection, retry loading here, or open {item.shortTitle} directly in a new tab.
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReload}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#05080b] transition-all hover:brightness-110"
                      style={{ backgroundColor: item.accentHex }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Standalone
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative flex h-24 w-24 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-spin rounded-[26px] border-2 border-transparent"
                      style={{
                        borderTopColor: item.accentHex,
                        borderRightColor: `rgba(${item.accentRgb}, 0.35)`,
                      }}
                    />
                    <div
                      className="h-16 w-16 overflow-hidden rounded-2xl border border-white/10 shadow-lg"
                      style={{
                        boxShadow: `0 0 36px -6px rgba(${item.accentRgb}, 0.55)`,
                      }}
                    >
                      <img src={item.icon} alt="" className="h-full w-full object-cover" />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <p className="font-display text-sm font-semibold text-white">
                      Loading {item.shortTitle}...
                    </p>
                    <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: '200%' }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                        className="h-full w-1/2 rounded-full"
                        style={{ backgroundColor: item.accentHex }}
                      />
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <iframe
          key={`${item.id}-${reloadKey}`}
          src={item.liveUrl}
          title={item.title}
          onLoad={() => {
            setIsLoading(false);
            setLoadTimedOut(false);
          }}
          className="h-full w-full border-0"
          allow="fullscreen; autoplay; vibrate; clipboard-write; accelerometer; gyroscope"
        />
      </div>
    </motion.div>
  );
}
