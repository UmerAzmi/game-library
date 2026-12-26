import { useEffect, useState } from 'react';
import {
  X,
  Play,
  ExternalLink,
  Check,
  Link2,
  Users,
  MonitorSmartphone,
  WifiOff,
  Calendar,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GitHubIcon } from './GitHubIcon';
import { Tooltip } from './Tooltip';
import type { CatalogItem } from '../types';

interface DetailsModalProps {
  item: CatalogItem;
  onClose: () => void;
  onPlay: (item: CatalogItem) => void;
  onCopied: (title: string) => void;
}

export function DetailsModal({ item, onClose, onPlay, onCopied }: DetailsModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.liveUrl);
      setCopied(true);
      onCopied(item.shortTitle);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may fail on restricted origins
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} details`}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-line bg-card p-6 shadow-2xl sm:rounded-3xl"
      >
        {/* Top accent line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background: `linear-gradient(90deg, transparent, rgb(${item.accentRgb}), transparent)`,
          }}
        />

        <div className="absolute right-4 top-4">
          <Tooltip label="Close (Esc)" side="bottom">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-elevated text-muted transition-colors hover:border-line-strong hover:text-fg"
              aria-label="Close details"
            >
              <X className="h-4 w-4" />
            </motion.button>
          </Tooltip>
        </div>

        <div className="flex items-center gap-4 pr-12">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-ink"
            style={{
              boxShadow: `0 10px 26px -10px rgba(${item.accentRgb}, 0.55)`,
            }}
          >
            <img src={item.icon} alt={`${item.title} icon`} className="h-full w-full object-cover" />
          </motion.div>
          <div>
            <span
              className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{
                color: item.accentHex,
                backgroundColor: `rgba(${item.accentRgb}, 0.14)`,
              }}
            >
              {item.kind} - {item.category}
            </span>
            <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-fg">
              {item.title}
            </h3>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted">{item.description}</p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1">
            {item.kind === 'game' ? (
              <Users className="h-3.5 w-3.5" />
            ) : (
              <MonitorSmartphone className="h-3.5 w-3.5" />
            )}
            {item.players}
          </span>
          {item.isOfflinePwa && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1">
              <WifiOff className="h-3.5 w-3.5" />
              Offline PWA
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 font-mono text-[11px]">
            <Calendar className="h-3.5 w-3.5" />
            Added {item.addedDate}
          </span>
        </div>

        <div className="mt-6">
          <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
            {item.kind === 'game' ? 'Modes & Highlights' : 'Features'}
          </h4>
          <ul className="mt-2.5 space-y-2">
            {item.features.map((feat, idx) => {
              const splitIdx = feat.indexOf(' - ');
              const hasLabel = splitIdx !== -1;
              const label = hasLabel ? feat.slice(0, splitIdx) : feat;
              const rest = hasLabel ? feat.slice(splitIdx + 3) : '';
              return (
                <motion.li
                  key={feat}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + idx * 0.025, duration: 0.22 }}
                  className="flex items-start gap-2.5 rounded-xl border border-line/70 bg-surface/65 px-3 py-2 text-xs leading-relaxed text-fg/90"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.accentHex }}
                  />
                  <span>
                    <strong className="font-semibold text-fg">{label}</strong>
                    {rest ? <span className="text-muted"> - {rest}</span> : null}
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              onClose();
              onPlay(item);
            }}
            className="play-btn-sheen relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-bold text-[#05080b] transition-all hover:brightness-110"
            style={{ backgroundColor: item.accentHex }}
          >
            <Play className="h-4 w-4 fill-current" />
            {item.kind === 'game' ? 'Play Now' : 'Launch'}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-xs font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface"
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="inline-flex items-center gap-1.5 text-emerald-400"
                >
                  <Check className="h-4 w-4" />
                  Copied
                </motion.span>
              ) : (
                <motion.span
                  key="link"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="inline-flex items-center gap-1.5"
                >
                  <Link2 className="h-4 w-4" />
                  Copy link
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.a
            whileTap={{ scale: 0.95 }}
            href={item.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-xs font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface"
          >
            <ExternalLink className="h-4 w-4" />
            Open
          </motion.a>

          <motion.a
            whileTap={{ scale: 0.95 }}
            href={item.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-xs font-semibold text-fg transition-colors hover:border-line-strong hover:bg-surface"
          >
            <GitHubIcon className="h-4 w-4" />
            Repo
          </motion.a>
        </div>
      </motion.div>
    </motion.div>
  );
}
