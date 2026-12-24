import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  RotateCw,
  ExternalLink,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { GitHubIcon } from './GitHubIcon';
import { motion } from 'motion/react';
import type { CatalogItem } from '../types';

interface EmbeddedPlayerProps {
  item: CatalogItem;
  onClose: () => void;
}

export function EmbeddedPlayer({ item, onClose }: EmbeddedPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setIsLoading(true);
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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col bg-[#05070a]"
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${item.title}`}
    >
      {/* Top control bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0a0e14]/95 px-3 py-2.5 backdrop-blur-md sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Library</span>
          </button>

          <img
            src={item.icon}
            alt=""
            className="h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover"
          />

          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-sm font-bold text-white">
              {item.shortTitle}
            </p>
            <p className="hidden truncate font-mono text-[10px] text-slate-400 sm:block">
              Attached live from GitHub Pages
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            title="Reload game"
            aria-label="Reload game"
          >
            <RotateCw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          <a
            href={item.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
            title="View GitHub repo"
            aria-label="View GitHub repo"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <a
            href={item.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#05080b] transition-transform hover:brightness-110"
            style={{ backgroundColor: item.accentHex }}
            title="Open standalone for full PWA mode"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Standalone</span>
          </a>
        </div>
      </div>

      {/* Embedded frame area */}
      <div className="relative flex-1 bg-[#05070a]">
        {isLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#05070a]">
            <div
              className="h-16 w-16 overflow-hidden rounded-2xl border border-white/10 shadow-lg"
              style={{
                boxShadow: `0 0 36px -6px rgba(${item.accentRgb}, 0.55)`,
              }}
            >
              <img src={item.icon} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <p className="font-display text-sm font-semibold text-white">
                Loading {item.shortTitle}...
              </p>
              <div className="h-1 w-36 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full w-1/2 animate-pulse rounded-full"
                  style={{ backgroundColor: item.accentHex }}
                />
              </div>
            </div>
          </div>
        )}

        <iframe
          key={`${item.id}-${reloadKey}`}
          src={item.liveUrl}
          title={item.title}
          onLoad={() => setIsLoading(false)}
          className="h-full w-full border-0"
          allow="fullscreen; autoplay; vibrate; clipboard-write; accelerometer; gyroscope"
        />
      </div>
    </motion.div>
  );
}
