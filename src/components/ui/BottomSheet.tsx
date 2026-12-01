import React from 'react';
import { X } from 'lucide-react';
import { useDialogBehavior } from './useDialogBehavior';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnBackdrop?: boolean;
  maxHeightClass?: string;
  className?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  ariaLabel,
  children,
  footer,
  closeOnBackdrop = true,
  maxHeightClass = 'max-h-[88%]',
  className = '',
}) => {
  const panelRef = useDialogBehavior(open, onClose);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? title ?? 'Bottom sheet'}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close sheet"
        onClick={closeOnBackdrop ? onClose : undefined}
        className="absolute inset-0 bg-canvas/75 backdrop-blur-xs cursor-default"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={[
          'relative z-10 flex flex-col w-full bg-surface border-t border-border rounded-t-2xl shadow-2xl overflow-hidden',
          maxHeightClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-active" />
        </div>

        {(title || subtitle) ? (
          <div className="flex items-start justify-between gap-3 px-4 pt-1 pb-3 border-b border-border shrink-0">
            <div className="min-w-0">
              {title ? (
                <h2 className="text-section font-bold text-ink truncate">{title}</h2>
              ) : null}
              {subtitle ? (
                <p className="text-body-sm text-muted mt-0.5">{subtitle}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 inline-flex items-center justify-center rounded-xl text-muted hover:text-ink hover:bg-elevated transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex justify-end px-2 pt-1 shrink-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-muted hover:text-ink hover:bg-elevated transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3.5">
          {children}
        </div>

        {footer ? (
          <div className="px-4 py-3 border-t border-border bg-surface shrink-0">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
};
