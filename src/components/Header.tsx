import { Moon, Sun, Gamepad2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GitHubIcon } from './GitHubIcon';
import { Tooltip } from './Tooltip';
import { OWNER } from '../data/catalog';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
  totalCount: number;
}

export function Header({ theme, onToggleTheme, totalCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-backdrop/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <a
          href="./"
          className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-xl"
          aria-label="UA Game Library Home"
        >
          <motion.span
            whileHover={{ rotate: -6, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-card text-fg shadow-sm transition-colors group-hover:border-accent/50"
          >
            <Gamepad2 className="h-5 w-5 text-accent" />
          </motion.span>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-tight text-fg sm:text-base">
              {OWNER.shortName} Game Library
            </p>
            <p className="flex items-center gap-1.5 font-mono text-[11px] text-muted">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              {totalCount} {totalCount === 1 ? 'title' : 'titles'} live
            </p>
          </div>
        </a>

        <div className="flex items-center gap-2">
          <Tooltip label="GitHub profile" side="bottom">
            <motion.a
              whileTap={{ scale: 0.95 }}
              href={OWNER.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:bg-elevated hover:text-fg"
              aria-label="GitHub Profile"
            >
              <GitHubIcon className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </motion.a>
          </Tooltip>

          <Tooltip label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} side="bottom">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onToggleTheme}
              className="relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-line bg-card text-muted transition-colors hover:border-line-strong hover:bg-elevated hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="inline-flex"
                  >
                    <Sun className="h-4 w-4 text-amber-300" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="inline-flex"
                  >
                    <Moon className="h-4 w-4 text-slate-700" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
