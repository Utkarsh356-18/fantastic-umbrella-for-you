import React from 'react';

export type StatTileTone = 'default' | 'accent' | 'success' | 'info';

export interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  tone?: StatTileTone;
  mono?: boolean;
  className?: string;
}

const VALUE_TONE_CLASSES: Record<StatTileTone, string> = {
  default: 'text-ink',
  accent: 'text-accent',
  success: 'text-success',
  info: 'text-info',
};

export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  unit,
  hint,
  tone = 'default',
  mono = true,
  className = '',
}) => {
  return (
    <div
      className={[
        'rounded-2xl bg-elevated border border-border px-3.5 py-3 flex flex-col gap-1',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="text-micro uppercase tracking-wider font-semibold text-muted truncate">
        {label}
      </span>
      <div className="flex items-baseline gap-1">
        <span
          className={[
            'text-title font-extrabold leading-none',
            mono ? 'font-mono-num' : '',
            VALUE_TONE_CLASSES[tone],
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {value}
        </span>
        {unit ? <span className="text-body-sm text-muted font-medium">{unit}</span> : null}
      </div>
      {hint ? <span className="text-body-sm text-muted truncate">{hint}</span> : null}
    </div>
  );
};
