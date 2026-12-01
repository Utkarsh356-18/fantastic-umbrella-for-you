import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-on-accent hover:bg-accent-hover rounded-full font-bold shadow-sm',
  secondary:
    'bg-elevated text-ink border border-border hover:bg-active rounded-xl font-semibold',
  ghost:
    'bg-transparent text-muted hover:text-ink hover:bg-elevated rounded-xl font-semibold',
  danger:
    'bg-danger-soft text-danger-text border border-danger/30 hover:bg-danger/25 rounded-full font-bold',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 py-2 text-body-sm gap-1.5',
  md: 'min-h-[44px] px-4 py-2.5 text-body gap-2',
  lg: 'min-h-[48px] px-5 py-3 text-card gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  type = 'button',
  disabled,
  children,
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center transition-colors cursor-pointer select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {leftIcon ? <span className="shrink-0 inline-flex">{leftIcon}</span> : null}
      <span>{children}</span>
      {rightIcon ? <span className="shrink-0 inline-flex">{rightIcon}</span> : null}
    </button>
  );
};
