import React from 'react';

export type CardVariant = 'surface' | 'elevated' | 'outline';
export type CardPadding = 'none' | 'sm' | 'md';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  surface: 'bg-surface border border-border',
  elevated: 'bg-elevated border border-border',
  outline: 'bg-transparent border border-border',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'px-4 py-3.5',
};

export const Card: React.FC<CardProps> = ({
  variant = 'surface',
  padding = 'md',
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={[
        'rounded-2xl text-ink',
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
};
