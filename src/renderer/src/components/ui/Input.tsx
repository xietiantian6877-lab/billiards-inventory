import type { InputHTMLAttributes } from 'react';

import { cn } from '../../lib/cn';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full border border-border-main bg-white px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary rounded-sm',
        className,
      )}
      {...props}
    />
  );
}
