import React from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center text-center rounded-2xl border border-border bg-surface px-5 py-8',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon ? (
        <div className="w-11 h-11 rounded-full bg-elevated border border-border flex items-center justify-center text-muted mb-3">
          {icon}
        </div>
      ) : null}
      <h3 className="text-card font-bold text-ink">{title}</h3>
      {description ? (
        <p className="text-body-sm text-muted mt-1 max-w-[260px]">{description}</p>
      ) : null}
      {action ? (
        <Button
          variant="secondary"
          size="sm"
          onClick={action.onClick}
          className="mt-4"
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  );
};
