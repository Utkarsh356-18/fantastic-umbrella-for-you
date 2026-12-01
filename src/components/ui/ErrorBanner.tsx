import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from './Button';

export interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
  className?: string;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  title,
  message,
  onRetry,
  retryLabel = 'Retry',
  onDismiss,
  className = '',
}) => {
  return (
    <div
      role="alert"
      className={[
        'rounded-2xl bg-danger-soft border border-danger/30 px-4 py-3 text-danger-text',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          {title ? <p className="text-card font-bold text-danger-text">{title}</p> : null}
          <p className="text-body-sm text-danger-text/90">{message}</p>
          {onRetry ? (
            <div className="mt-2.5">
              <Button variant="danger" size="sm" onClick={onRetry}>
                {retryLabel}
              </Button>
            </div>
          ) : null}
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="min-h-[44px] min-w-[44px] -mr-2 -my-2 inline-flex items-center justify-center rounded-xl text-danger-text/80 hover:text-danger-text hover:bg-danger/15 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
