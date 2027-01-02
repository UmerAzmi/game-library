import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react';

export type SortOption = 'default' | 'alpha' | 'recent' | 'favorites';

interface SortMenuProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'default', label: 'Featured' },
  { id: 'alpha', label: 'Title (A - Z)' },
  { id: 'recent', label: 'Recently played' },
  { id: 'favorites', label: 'Favorites first' },
];

export function SortMenu({ value, onChange }: SortMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const currentLabel = OPTIONS.find((opt) => opt.id === value)?.label ?? 'Featured';

  useEffect(() => {
    if (!open) return;

    const selectedIndex = Math.max(
      0,
      OPTIONS.findIndex((opt) => opt.id === value)
    );
    optionRefs.current[selectedIndex]?.focus();

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, value]);

  const handleOptionKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      optionRefs.current[(idx + 1) % OPTIONS.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      optionRefs.current[(idx - 1 + OPTIONS.length) % OPTIONS.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      optionRefs.current[OPTIONS.length - 1]?.focus();
    }
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Sort titles"
        className={`inline-flex h-[42px] items-center gap-2 rounded-xl border bg-card/90 px-3 text-xs font-medium text-fg backdrop-blur-md transition-all hover:border-line-strong hover:bg-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 sm:h-[38px] ${
          open ? 'border-accent/50 bg-elevated' : 'border-line'
        }`}
      >
        <ArrowUpDown className="h-3.5 w-3.5 text-muted" />
        <span className="hidden sm:inline">{currentLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${
            open ? 'rotate-180 text-fg' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Sort options"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-40 mt-2 w-48 overflow-hidden rounded-2xl border border-line bg-card/95 p-1.5 shadow-2xl backdrop-blur-xl"
          >
            {OPTIONS.map((opt, idx) => {
              const selected = opt.id === value;
              return (
                <li key={opt.id}>
                  <button
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                    onClick={() => {
                      onChange(opt.id);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/45 ${
                      selected
                        ? 'bg-accent/15 text-fg'
                        : 'text-muted hover:bg-elevated hover:text-fg'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      >
                        <Check className="h-3.5 w-3.5 text-accent" />
                      </motion.span>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
