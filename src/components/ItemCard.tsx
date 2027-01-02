import { memo, useRef } from 'react';
import {
  Play,
  ArrowUpRight,
  Info,
  Star,
  Users,
  MonitorSmartphone,
  WifiOff,
  Clock,
  Sparkles,
} from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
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
  onPreloadDetails: () => void;
  onToggleFavorite: (id: string) => void;
  onHoverAccent: (rgb: string | null) => void;
}

const CAN_TILT =
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function ItemCardComponent({
  item,
  index,
  isFavorite,
  lastPlayedLabel,
  onPlay,
  onDetails,
  onPreloadDetails,
  onToggleFavorite,
  onHoverAccent,
}: ItemCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 260, damping: 24, mass: 0.4 });
  const springY = useSpring(pointerY, { stiffness: 260, damping: 24, mass: 0.4 });

  // Subtle magnetic 3D tilt (kept gentle so text stays razor-sharp)
  const rotateY = useTransform(springX, [-0.5, 0.5], [-2.4, 2.4]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [2.4, -2.4]);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (CAN_TILT && rect.width > 0 && rect.height > 0) {
      pointerX.set(x / rect.width - 0.5);
      pointerY.set(y / rect.height - 0.5);
    }
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') {
      onHoverAccent(item.accentRgb);
    }
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    onHoverAccent(null);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.34,
        delay: Math.min(index * 0.055, 0.25),
        ease: [0.22, 1, 0.36, 1],
        layout: { type: 'spring', stiffness: 360, damping: 32 },
      }}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={
        {
          '--item-accent': item.accentHex,
          '--item-accent-rgb': item.accentRgb,
          '--item-accent-light': item.accentTextLight,
          transformPerspective: 980,
          rotateX: CAN_TILT ? rotateX : 0,
          rotateY: CAN_TILT ? rotateY : 0,
        } as React.CSSProperties
      }
      className="group relative flex h-full flex-col rounded-3xl border border-line bg-card p-5 shadow-card transition-[border-color,box-shadow] duration-300 hover:z-20 focus-within:z-20 hover:border-[rgb(var(--item-accent-rgb)/0.42)] sm:p-6"
    >
      {/* Clipped decorative layers kept separate so tooltips never clip or cause card scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        {/* Interior radial spotlight sheen (zero React re-renders) */}
        <div className="card-interior-spot absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Cursor-tracked 1px perimeter border glow */}
        <div className="card-border-glow" />

        {/* Top accent hairline */}
        <div
          className="absolute inset-x-0 top-0 h-[2px] opacity-65 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `linear-gradient(90deg, transparent, rgb(${item.accentRgb}), transparent)`,
          }}
        />

        {/* Ambient corner aura */}
        <div
          className="absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-[0.1] blur-3xl transition-all duration-500 group-hover:scale-110 group-hover:opacity-[0.22]"
          style={{ backgroundColor: item.accentHex }}
        />
      </div>

      {/* Header Row */}
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, rotate: -1.5 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            onClick={() => onPlay(item)}
            className="icon-glint icon-frame relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-ink shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            style={{
              boxShadow: `0 12px 28px -12px rgba(${item.accentRgb}, 0.58)`,
            }}
            aria-label={item.kind === 'game' ? `Play ${item.title}` : `Launch ${item.title}`}
          >
            <img
              src={item.icon}
              alt={`${item.title} icon`}
              width={80}
              height={80}
              decoding="async"
              loading="eager"
              fetchPriority="high"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </motion.button>

          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className="item-accent-text inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                style={{
                  backgroundColor: `rgba(${item.accentRgb}, 0.13)`,
                  border: `1px solid rgba(${item.accentRgb}, 0.32)`,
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

        <Tooltip label={isFavorite ? 'Remove favorite' : 'Add to favorites'} side="bottom" align="end">
          <motion.button
            type="button"
            whileTap={{ scale: 0.8 }}
            onClick={() => onToggleFavorite(item.id)}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-elevated/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50 sm:h-9 sm:w-9 ${
              isFavorite
                ? 'border-amber-400/45 text-amber-400'
                : 'border-line text-muted hover:border-line-strong hover:text-amber-400'
            }`}
            aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
            aria-pressed={isFavorite}
          >
            <motion.span
              key={isFavorite ? 'fav-on' : 'fav-off'}
              initial={isFavorite ? { scale: 0.45, rotate: -28 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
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
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/85 px-2.5 py-1 transition-colors group-hover:border-line-strong/80">
          {item.kind === 'game' ? (
            <Users className="h-3.5 w-3.5 text-fg/70" />
          ) : (
            <MonitorSmartphone className="h-3.5 w-3.5 text-fg/70" />
          )}
          {item.players}
        </span>

        {item.isOfflinePwa ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/85 px-2.5 py-1 transition-colors group-hover:border-line-strong/80">
            <WifiOff className="h-3.5 w-3.5 text-fg/70" />
            Offline PWA
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/85 px-2.5 py-1 transition-colors group-hover:border-line-strong/80">
            <Sparkles className="h-3.5 w-3.5 text-fg/70" />
            {item.tags[0]}
          </span>
        )}

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/85 px-2.5 py-1 tabular-nums transition-colors group-hover:border-line-strong/80">
          {item.features.length} {item.kind === 'game' ? 'highlights' : 'features'}
        </span>

        {lastPlayedLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/85 px-2.5 py-1 font-mono text-[11px] tabular-nums text-fg/85">
            <Clock className="h-3 w-3 text-accent" />
            {lastPlayedLabel}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="relative mt-auto flex flex-wrap items-center gap-2 pt-6">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onPlay(item)}
          className="play-btn-sheen group/play relative inline-flex h-[42px] flex-1 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-xl px-4 text-sm font-bold transition-[filter,transform] duration-150 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          style={{
            backgroundColor: item.accentHex,
            color: item.onAccent,
            boxShadow: `0 12px 24px -12px rgba(${item.accentRgb}, 0.82)`,
          }}
        >
          <Play className="h-4 w-4 fill-current transition-transform duration-200 group-hover/play:translate-x-0.5 group-hover/play:scale-105" />
          {item.kind === 'game' ? 'Play Now' : 'Launch'}
        </motion.button>

        <Tooltip label={item.kind === 'game' ? 'Modes & info' : 'Features & info'}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onPointerEnter={onPreloadDetails}
            onFocus={onPreloadDetails}
            onClick={() => onDetails(item)}
            className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated px-3 text-xs font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            aria-label={`Details for ${item.title}`}
          >
            <Info className="h-4 w-4" />
            <span className="hidden lg:inline">Details</span>
          </motion.button>
        </Tooltip>

        <Tooltip label="Open in new tab" align="end">
          <motion.a
            whileTap={{ scale: 0.94 }}
            href={item.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-line-strong hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            aria-label={`Open ${item.title} in new tab`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </motion.a>
        </Tooltip>

        <Tooltip label="GitHub repo" align="end">
          <motion.a
            whileTap={{ scale: 0.94 }}
            href={item.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-line-strong hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
            aria-label={`View ${item.title} on GitHub`}
          >
            <GitHubIcon className="h-4 w-4" />
          </motion.a>
        </Tooltip>
      </div>
    </motion.article>
  );
}

export const ItemCard = memo(ItemCardComponent);
