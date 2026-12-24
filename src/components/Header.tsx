import { Moon, Sun, Gamepad2 } from 'lucide-react';
import { GitHubIcon } from './GitHubIcon';
import { OWNER } from '../data/catalog';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
  totalCount: number;
}

export function Header({ theme, onToggleTheme, totalCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-backdrop/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <a
          href="./"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label="UA Game Library Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-card text-fg shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Gamepad2 className="h-5 w-5 text-indigo-400" />
          </span>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-tight text-fg sm:text-base">
              {OWNER.shortName} Game Library
            </p>
            <p className="font-mono text-[11px] text-muted">
              {totalCount} {totalCount === 1 ? 'title' : 'titles'} live
            </p>
          </div>
        </a>

        <div className="flex items-center gap-2">
          <a
            href={OWNER.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-medium text-muted transition-colors hover:border-line hover:bg-elevated hover:text-fg"
            aria-label="GitHub Profile"
          >
            <GitHubIcon className="h-4 w-4" />
            <span className="hidden sm:inline">GitHub</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-card text-muted transition-colors hover:bg-elevated hover:text-fg"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
