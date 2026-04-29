import type { ButtonHTMLAttributes } from 'react';

import { cn } from '../../lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ className, variant = 'secondary', ...props }: ButtonProps) {
  const base = 'btn-theme';
  const variants: Record<ButtonVariant, string> = {
    primary: 'btn-theme-primary',
    secondary: '',
    danger: 'text-danger hover:bg-red-50 hover:border-danger/30',
    ghost: 'border-none shadow-none bg-transparent hover:bg-gray-100',
  };

  return <button className={cn(base, variants[variant], className)} {...props} />;
}
