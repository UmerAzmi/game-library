import { AnimatePresence, motion } from 'motion/react';
import { Check, Info, AlertCircle, X } from 'lucide-react';

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col items-center gap-2 sm:left-auto sm:right-5 sm:w-auto sm:translate-x-0 sm:items-end"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const icon =
            toast.tone === 'success' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : toast.tone === 'error' ? (
              <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Info className="h-3.5 w-3.5 text-cyan-400" />
            );

          const ringClass =
            toast.tone === 'success'
              ? 'border-emerald-500/35'
              : toast.tone === 'error'
                ? 'border-rose-500/35'
                : 'border-line';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl border bg-card/95 px-3.5 py-2.5 text-xs font-medium text-fg shadow-xl backdrop-blur-xl ${ringClass}`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface">
                {icon}
              </span>
              <span className="whitespace-nowrap">{toast.text}</span>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="ml-1 rounded-md p-0.5 text-muted transition-colors hover:bg-surface hover:text-fg"
                aria-label="Dismiss notification"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
