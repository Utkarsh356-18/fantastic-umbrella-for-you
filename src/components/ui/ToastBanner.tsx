import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export type ToastTone = 'info' | 'success' | 'danger';

export interface ToastState {
  id: number;
  message: string;
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ShowToastOptions {
  tone?: ToastTone;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

export function useToast(defaultDurationMs = 2600) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismissToast = useCallback(() => {
    clearTimer();
    setToast(null);
  }, [clearTimer]);

  const showToast = useCallback(
    (message: string, options?: ShowToastOptions) => {
      clearTimer();
      idRef.current += 1;
      setToast({
        id: idRef.current,
        message,
        tone: options?.tone ?? 'info',
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });

      const duration = options?.durationMs ?? defaultDurationMs;
      if (duration > 0) {
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          setToast(null);
        }, duration);
      }
    },
    [clearTimer, defaultDurationMs],
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return { toast, showToast, dismissToast };
}

export interface ToastBannerProps {
  toast: ToastState | null;
  onDismiss: () => void;
  className?: string;
}

const TONE_CLASSES: Record<ToastTone, string> = {
  info: 'bg-elevated border-border text-ink',
  success: 'bg-elevated border-success/40 text-success',
  danger: 'bg-danger-soft border-danger/35 text-danger-text',
};

export const ToastBanner: React.FC<ToastBannerProps> = ({
  toast,
  onDismiss,
  className = '',
}) => {
  if (!toast) return null;

  const tone = toast.tone ?? 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'absolute bottom-20 left-4 right-4 z-40 rounded-2xl border px-4 py-2.5 shadow-xl',
        'flex items-center justify-between gap-2',
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="text-body font-medium truncate">{toast.message}</span>
      <div className="flex items-center gap-1 shrink-0">
        {toast.actionLabel && toast.onAction ? (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="min-h-[44px] px-2.5 inline-flex items-center text-body-sm font-bold text-accent hover:text-accent-hover cursor-pointer"
          >
            {toast.actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-muted hover:text-ink cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
