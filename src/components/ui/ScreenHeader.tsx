import React from 'react';
import { ChevronLeft } from 'lucide-react';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  sticky?: boolean;
  className?: string;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Go back',
  leftSlot,
  rightSlot,
  sticky = true,
  className = '',
}) => {
  return (
    <header
      className={[
        'flex items-center justify-between gap-3 px-4 py-3 bg-canvas/95 backdrop-blur-sm border-b border-border',
        sticky ? 'sticky top-0 z-20' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center gap-2 min-w-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-ink hover:bg-elevated transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : null}
        {leftSlot}
        <div className="min-w-0">
          <h1 className="text-title font-extrabold text-ink truncate">{title}</h1>
          {subtitle ? (
            <p className="text-body-sm text-muted truncate">{subtitle}</p>
          ) : null}
        </div>
      </div>

      {rightSlot ? (
        <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>
      ) : null}
    </header>
  );
};
