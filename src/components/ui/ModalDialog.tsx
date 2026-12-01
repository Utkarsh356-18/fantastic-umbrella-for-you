import React from 'react';
import { X } from 'lucide-react';
import { useDialogBehavior } from './useDialogBehavior';

export interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnBackdrop?: boolean;
  className?: string;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  ariaLabel,
  children,
  footer,
  closeOnBackdrop = true,
  className = '',
}) => {
  const panelRef = useDialogBehavior(open, onClose);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? title ?? 'Dialog'}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close dialog"
        onClick={closeOnBackdrop ? onClose : undefined}
        className="absolute inset-0 bg-canvas/80 backdrop-blur-xs cursor-default"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={[
          'relative z-10 w-full max-w-sm bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85%]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {(title || subtitle) ? (
          <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-border shrink-0">
            <div className="min-w-0">
              {title ? (
                <h2 className="text-section font-bold text-ink">{title}</h2>
              ) : null}
              {subtitle ? (
                <p className="text-body-sm text-muted mt-0.5">{subtitle}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-h-[44px] min-w-[44px] -mr-2 -my-1.5 inline-flex items-center justify-center rounded-xl text-muted hover:text-ink hover:bg-elevated transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : null}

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
