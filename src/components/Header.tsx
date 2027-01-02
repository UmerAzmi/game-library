import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { GitHubIcon } from './GitHubIcon';
import { Tooltip } from './Tooltip';
import { OWNER } from '../data/catalog';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
  totalCount: number;
}

export function Header({ theme, onToggleTheme, totalCount }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors duration-300 ${
        scrolled
          ? 'border-line bg-backdrop/88 shadow-[0_8px_30px_-20px_rgba(0,0,0,0.6)]'
          : 'border-line/65 bg-backdrop/70'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
          href="./"
          className="group flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45"
          aria-label="UA Game Library Home"
        >
          <motion.span
            whileHover={{ rotate: -4, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            className="relative inline-flex shrink-0 rounded-xl shadow-[0_8px_24px_-10px_rgba(34,211,238,0.55)] transition-shadow duration-300 group-hover:shadow-[0_10px_28px_-8px_rgba(34,211,238,0.75)]"
          >
            <BrandLogo className="h-9 w-9 sm:h-10 sm:w-10" />
          </motion.span>

          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-tight text-fg sm:text-base">
              {OWNER.shortName} Game Library
            </p>
            <p className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              {totalCount} {totalCount === 1 ? 'title' : 'titles'} live
            </p>
          </div>
        </a>

        <div className="flex items-center gap-2">
          <Tooltip label="GitHub profile" side="bottom" align="end">
            <motion.a
              whileTap={{ scale: 0.95 }}
              href={OWNER.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-card/90 px-3 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:bg-elevated hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 sm:h-9"
              aria-label="GitHub Profile"
            >
              <GitHubIcon className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </motion.a>
          </Tooltip>

          <Tooltip
            label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            side="bottom"
            align="end"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={onToggleTheme}
              className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-line bg-card/90 text-muted transition-colors hover:border-line-strong hover:bg-elevated hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 sm:h-9 sm:w-9"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <AnimatePresence initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -80, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 80, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Sun className="h-4 w-4 text-amber-300" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 80, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -80, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Moon className="h-4 w-4 text-slate-700" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </Tooltip>
        </div>
      </div>

      {/* Scroll-linked accent progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none h-[1.5px] w-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 opacity-80"
      />
    </header>
  );
}
