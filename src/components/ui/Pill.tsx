import React from 'react';

export type PillTone = 'neutral' | 'accent' | 'success' | 'info' | 'danger';

export interface PillProps {
  children: React.ReactNode;
  tone?: PillTone;
  active?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
}

const TONE_CLASSES: Record<PillTone, string> = {
  neutral: 'bg-elevated text-muted border border-border',
  accent: 'bg-accent/15 text-accent border border-accent/35',
  success: 'bg-success/15 text-success border border-success/35',
  info: 'bg-info/15 text-info border border-info/35',
  danger: 'bg-danger-soft text-danger-text border border-danger/30',
};

const ACTIVE_CLASS = 'bg-accent text-on-accent border border-accent font-bold';

export const Pill: React.FC<PillProps> = ({
  children,
  tone = 'neutral',
  active = false,
  onClick,
  ariaLabel,
  className = '',
  disabled = false,
}) => {
  const toneClass = active ? ACTIVE_CLASS : TONE_CLASSES[tone];

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={active}
        aria-label={ariaLabel}
        className={[
          'inline-flex items-center justify-center gap-1.5 rounded-full min-h-[44px] px-3.5 py-2',
          'text-body-sm font-semibold transition-colors cursor-pointer',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          toneClass,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {children}
      </button>
    );
  }

  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1',
        'text-micro font-semibold uppercase tracking-wider',
        toneClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
};
