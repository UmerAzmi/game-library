import {
  Play,
  ExternalLink,
  Info,
  Star,
  Users,
  WifiOff,
  Clock,
} from 'lucide-react';
import { GitHubIcon } from './GitHubIcon';
import { motion } from 'motion/react';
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
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      style={
        {
          '--item-accent': item.accentHex,
          '--item-accent-rgb': item.accentRgb,
        } as React.CSSProperties
      }
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(var(--item-accent-rgb),0.5)] sm:p-6"
    >
      {/* Top accent line */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, transparent, rgb(${item.accentRgb}), transparent)`,
        }}
      />

      {/* Ambient corner glow */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full opacity-[0.10] blur-3xl transition-opacity duration-300 group-hover:opacity-[0.22]"
        style={{ backgroundColor: item.accentHex }}
      />

      {/* Header Row */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onPlay(item)}
            className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-md transition-transform duration-300 group-hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{
              boxShadow: `0 10px 28px -12px rgba(${item.accentRgb}, 0.55)`,
            }}
            aria-label={`Play ${item.title}`}
          >
            <img
              src={item.icon}
              alt={`${item.title} icon`}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </button>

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

        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-elevated/70 text-muted transition-all hover:scale-105 hover:text-amber-400"
          aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
          title={isFavorite ? 'Remove favorite' : 'Add to favorites'}
        >
          <Star
            className={`h-4 w-4 transition-colors ${
              isFavorite ? 'fill-amber-400 text-amber-400' : ''
            }`}
          />
        </button>
      </div>

      {/* Tagline */}
      <p className="relative mt-4 text-sm leading-relaxed text-muted">{item.tagline}</p>

      {/* Meta badges */}
      <div className="relative mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1">
          <Users className="h-3.5 w-3.5 text-fg/70" />
          {item.players}
        </span>

        {item.isOfflinePwa && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1">
            <WifiOff className="h-3.5 w-3.5 text-fg/70" />
            Offline PWA
          </span>
        )}

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1">
          {item.features.length} {item.kind === 'game' ? 'highlights' : 'features'}
        </span>

        {lastPlayedLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/80 px-2.5 py-1 font-mono text-[11px] text-fg/80">
            <Clock className="h-3 w-3" />
            {lastPlayedLabel}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="relative mt-6 flex flex-wrap items-center gap-2 pt-2">
        <button
          type="button"
          onClick={() => onPlay(item)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#05080b] transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
          style={{
            backgroundColor: item.accentHex,
            boxShadow: `0 8px 20px -8px rgba(${item.accentRgb}, 0.7)`,
          }}
        >
          <Play className="h-4 w-4 fill-current" />
          {item.kind === 'game' ? 'Play Now' : 'Launch'}
        </button>

        <button
          type="button"
          onClick={() => onDetails(item)}
          className="inline-flex h-[40px] items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated px-3 text-xs font-semibold text-fg transition-colors hover:border-fg/25 hover:bg-surface"
          title="View details and modes"
          aria-label={`Details for ${item.title}`}
        >
          <Info className="h-4 w-4" />
          <span className="hidden sm:inline">Details</span>
        </button>

        <a
          href={item.liveUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-fg/25 hover:text-fg"
          title="Open standalone site"
          aria-label={`Open ${item.title} in new tab`}
        >
          <ExternalLink className="h-4 w-4" />
        </a>

        <a
          href={item.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-fg/25 hover:text-fg"
          title="View GitHub repo"
          aria-label={`View ${item.title} on GitHub`}
        >
          <GitHubIcon className="h-4 w-4" />
        </a>
      </div>
    </motion.article>
  );
}
