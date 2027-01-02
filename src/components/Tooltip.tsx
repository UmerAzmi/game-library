import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface TooltipProps {
  label: string;
  children: React.ReactNode;
  side?: 'top' | 'bottom';
  align?: 'center' | 'start' | 'end';
  delayMs?: number;
}

export function Tooltip({
  label,
  children,
  side = 'top',
  align = 'center',
  delayMs = 220,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const show = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(true), delayMs);
  };

  const hide = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const verticalClass = side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2';
  const horizontalClass =
    align === 'end' ? 'right-0' : align === 'start' ? 'left-0' : 'left-1/2';

  const initialY = side === 'bottom' ? -4 : 4;
  const xOffset = align === 'center' ? '-50%' : '0%';

  return (
    <span
      className="relative inline-flex shrink-0"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            key="tooltip"
            role="tooltip"
            initial={{ opacity: 0, y: initialY, scale: 0.94, x: xOffset }}
            animate={{ opacity: 1, y: 0, scale: 1, x: xOffset }}
            exit={{ opacity: 0, y: initialY, scale: 0.94, x: xOffset }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute z-50 hidden whitespace-nowrap rounded-lg border border-line bg-elevated/95 px-2.5 py-1 text-[11px] font-medium text-fg shadow-lg backdrop-blur-md sm:block ${verticalClass} ${horizontalClass}`}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
