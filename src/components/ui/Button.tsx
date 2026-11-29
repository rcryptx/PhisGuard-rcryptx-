import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Slot } from './Slot';

import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'outline-accent';
type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  loading?: boolean;
  asChild?: boolean;
};

export function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  asChild = false,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        {
          // Sizes
          'h-9 px-3 text-xs': size === 'sm',
          'h-11 px-5 text-sm': size === 'md',
          'h-12 px-6 text-base': size === 'lg',
          // Variants
          'border border-brand-primary bg-brand-primary text-white hover:bg-brand-primary-hover hover:border-brand-primary-hover dark:border-brand-primary-hover dark:bg-brand-primary-hover dark:text-white dark:hover:bg-brand-primary': variant === 'primary',
          'border border-border-default bg-surface text-text-primary hover:bg-surface-hover hover:border-border-strong': variant === 'secondary',
          'border-transparent bg-transparent text-text-tertiary hover:bg-surface-hover hover:text-text-primary': variant === 'ghost',
          'border border-accent-primary bg-accent-primary text-white hover:bg-accent-primary-hover hover:border-accent-primary-hover': variant === 'accent',
          'border border-accent-border bg-transparent text-accent-text hover:bg-accent-bg hover:border-accent-primary': variant === 'outline-accent',
          // Disabled/Loading
          'opacity-50 cursor-not-allowed': isDisabled,
        },
        className,
      )}
      disabled={isDisabled}
      aria-busy={loading}
      {...props}
    >
      {loading && (
        <svg
          className="h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </Comp>
  );
}