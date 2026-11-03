'use client';

import React from 'react';
import Link from 'next/link';

export interface TactileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'success' | 'amber' | 'dark' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  badge?: string;
  icon?: React.ReactNode;
  href?: string;
  fullWidth?: boolean;
}

export function TactileButton({
  children,
  variant = 'primary',
  size = 'md',
  badge,
  icon,
  href,
  fullWidth = false,
  className = '',
  disabled,
  onClick,
  ...props
}: TactileButtonProps) {
  const baseClasses =
    'btn-tactile rounded-xl font-headline tracking-wide uppercase transition-all duration-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none';

  const sizeClasses = {
    sm: 'text-xs px-3.5 py-2 min-h-[38px]',
    md: 'text-sm px-5 py-3 min-h-[46px]',
    lg: 'text-base px-6 py-4 min-h-[54px] font-extrabold',
  }[size];

  const variantClasses = {
    primary:
      'btn-tactile-primary text-white shadow-tactile-primary active:shadow-tactile-primary-active',
    success:
      'btn-tactile-success text-white shadow-tactile-success active:shadow-tactile-success-active',
    amber:
      'btn-tactile-amber text-slate-950 font-black shadow-tactile-amber active:shadow-tactile-amber-active',
    dark:
      'btn-tactile-dark text-on-surface bg-surface-container shadow-tactile-dark active:shadow-tactile-dark-active border border-white/10 hover:border-primary/40',
    ghost:
      'bg-transparent hover:bg-surface-container-high text-on-surface border border-white/10 active:translate-y-0.5',
  }[variant];

  const widthClass = fullWidth ? 'w-full' : '';

  const content = (
    <>
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {badge && (
        <span className="ml-1.5 px-2 py-0.5 rounded-md text-[10px] font-metric font-bold uppercase tracking-wider bg-black/30 border border-white/20 text-white/90">
          {badge}
        </span>
      )}
    </>
  );

  if (href && !disabled) {
    return (
      <Link
        href={href}
        className={`${baseClasses} ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  );
}
