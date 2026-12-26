import { useRef, useState } from 'react';
import {
  Play,
  ExternalLink,
  Info,
  Star,
  Users,
  MonitorSmartphone,
  WifiOff,
  Clock,
} from 'lucide-react';
import { motion } from 'motion/react';
import { GitHubIcon } from './GitHubIcon';
import { Tooltip } from './Tooltip';
import type { CatalogItem } from '../types';

interface ItemCardProps {
  item: CatalogItem;
  index: number;
  isFavorite: boolean;
  lastPlayedLabel: string | null;
  onPlay: (item: CatalogItem) => void;
  onDetails: (item: CatalogItem) => void;
  onToggleFavorite: (id: string) => void;
}

export function ItemCard({
  item,
  index,
  isFavorite,
  lastPlayedLabel,
  onPlay,
  onDetails,
  onToggleFavorite,
}: ItemCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }}
      transition={{
        duration: 0.28,
        delay: index * 0.05,
        ease: [0.22, 1, 0.36, 1],
        layout: { type: 'spring', stiffness: 360, damping: 32 },
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      style={
        {
          '--item-accent': item.accentHex,
          '--item-accent-rgb': item.accentRgb,
        } as React.CSSProperties
      }
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-card p-5 shadow-card transition-colors duration-300 hover:border-[rgba(var(--item-accent-rgb),0.55)] sm:p-6"
    >
      {/* Cursor spotlight sheen (Aceternity / Magic UI style) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, rgba(${item.accentRgb}, 0.13), transparent 62%)`,
        }}
      />

      {/* Top accent line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent, rgb(${item.accentRgb}), transparent)`,
        }}
      />

      {/* Ambient corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full opacity-[0.11] blur-3xl transition-opacity duration-300 group-hover:opacity-[0.24]"
        style={{ backgroundColor: item.accentHex }}
      />

      {/* Header Row */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, rotate: -1.5 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            onClick={() => onPlay(item)}
            className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            style={{
              boxShadow: `0 10px 28px -12px rgba(${item.accentRgb}, 0.6)`,
            }}
            aria-label={item.kind === 'game' ? `Play ${item.title}` : `Launch ${item.title}`}
          >
            <img
              src={item.icon}
              alt={`${item.title} icon`}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </motion.button>

          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                style={{
                  color: item.accentHex,
                  backgroundColor: `rgba(${item.accentRgb}, 0.14)`,
                  border: `1px solid rgba(${item.accentRgb}, 0.3)`,
                }}
              >
                {item.kind === 'game' ? 'Game' : 'App'}
              </span>
              <span className="inline-flex items-center rounded-full border border-line bg-elevated px-2 py-0.5 font-mono text-[10px] font-medium text-muted">
                {item.category}
              </span>
            </div>

            <h2 className="font-display text-lg font-bold leading-snug tracking-tight text-fg sm:text-xl">
              {item.title}
            </h2>
          </div>
        </div>

        <Tooltip label={isFavorite ? 'Remove favorite' : 'Add to favorites'}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.82 }}
            onClick={() => onToggleFavorite(item.id)}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-elevated/75 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50 ${
              isFavorite
                ? 'border-amber-400/40 text-amber-400'
                : 'border-line text-muted hover:border-line-strong hover:text-amber-400'
            }`}
            aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
            aria-pressed={isFavorite}
          >
            <motion.span
              key={isFavorite ? 'fav-on' : 'fav-off'}
              initial={isFavorite ? { scale: 0.5, rotate: -25 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="inline-flex"
            >
              <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
            </motion.span>
          </motion.button>
        </Tooltip>
      </div>

      {/* Tagline */}
      <p className="relative mt-4 text-sm leading-relaxed text-muted">{item.tagline}</p>

      {/* Meta badges */}
      <div className="relative mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1 transition-colors group-hover:border-line-strong/80">
          {item.kind === 'game' ? (
            <Users className="h-3.5 w-3.5 text-fg/70" />
          ) : (
            <MonitorSmartphone className="h-3.5 w-3.5 text-fg/70" />
          )}
          {item.players}
        </span>

        {item.isOfflinePwa && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1 transition-colors group-hover:border-line-strong/80">
            <WifiOff className="h-3.5 w-3.5 text-fg/70" />
            Offline PWA
          </span>
        )}

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1 transition-colors group-hover:border-line-strong/80">
          {item.features.length} {item.kind === 'game' ? 'highlights' : 'features'}
        </span>

        {lastPlayedLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1 font-mono text-[11px] text-fg/85">
            <Clock className="h-3 w-3 text-accent" />
            {lastPlayedLabel}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="relative mt-6 flex flex-wrap items-center gap-2 pt-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onPlay(item)}
          className="play-btn-sheen relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-bold text-[#05080b] transition-all duration-150 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          style={{
            backgroundColor: item.accentHex,
            boxShadow: `0 10px 22px -10px rgba(${item.accentRgb}, 0.78)`,
          }}
        >
          <Play className="h-4 w-4 fill-current" />
          {item.kind === 'game' ? 'Play Now' : 'Launch'}
        </motion.button>

        <Tooltip label={item.kind === 'game' ? 'Modes & info' : 'Features & info'}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onDetails(item)}
            className="inline-flex h-[40px] items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated px-3 text-xs font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            aria-label={`Details for ${item.title}`}
          >
            <Info className="h-4 w-4" />
            <span className="hidden sm:inline">Details</span>
          </motion.button>
        </Tooltip>

        <Tooltip label="Open in new tab">
          <motion.a
            whileTap={{ scale: 0.94 }}
            href={item.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-line-strong hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            aria-label={`Open ${item.title} in new tab`}
          >
            <ExternalLink className="h-4 w-4" />
          </motion.a>
        </Tooltip>

        <Tooltip label="GitHub repo">
          <motion.a
            whileTap={{ scale: 0.94 }}
            href={item.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-line-strong hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            aria-label={`View ${item.title} on GitHub`}
          >
            <GitHubIcon className="h-4 w-4" />
          </motion.a>
        </Tooltip>
      </div>
    </motion.article>
  );
}
