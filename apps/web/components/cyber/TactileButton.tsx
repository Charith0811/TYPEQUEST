'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';

export interface TactileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'success' | 'amber' | 'dark' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  badge?: string;
  icon?: React.ReactNode;
  href?: string;
  fullWidth?: boolean;
  isLoading?: boolean;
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
  isLoading = false,
  onClick,
  ...props
}: TactileButtonProps) {
  const shouldReduceMotion = useReducedMotion();

  const baseClasses =
    'relative group btn-tactile rounded-xl font-headline tracking-wide uppercase transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none select-none overflow-hidden';

  const sizeClasses = {
    sm: 'text-xs px-3.5 py-2 min-h-[38px]',
    md: 'text-sm px-5 py-3 min-h-[46px]',
    lg: 'text-base px-6 py-4 min-h-[54px] font-extrabold',
  }[size];

  const variantClasses = {
    primary:
      'btn-tactile-primary text-white shadow-tactile-primary active:shadow-tactile-primary-active hover:shadow-[0_0_25px_rgba(128,131,255,0.45)]',
    success:
      'btn-tactile-success text-white shadow-tactile-success active:shadow-tactile-success-active hover:shadow-[0_0_25px_rgba(78,222,163,0.45)]',
    amber:
      'btn-tactile-amber text-slate-950 font-black shadow-tactile-amber active:shadow-tactile-amber-active hover:shadow-[0_0_25px_rgba(255,185,95,0.45)]',
    dark:
      'btn-tactile-dark text-on-surface bg-surface-container shadow-tactile-dark active:shadow-tactile-dark-active border border-white/10 hover:border-primary/40 hover:bg-surface-container-high',
    ghost:
      'bg-transparent hover:bg-surface-container-high text-on-surface border border-white/10 active:translate-y-0.5',
  }[variant];

  const widthClass = fullWidth ? 'w-full' : '';

  const motionProps = shouldReduceMotion
    ? {}
    : {
        whileHover: disabled || isLoading ? undefined : { scale: 1.02 },
        whileTap: disabled || isLoading ? undefined : { scale: 0.98, y: 2 },
        transition: { type: 'spring' as const, stiffness: 450, damping: 25 },
      };

  const content = (
    <>
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
      ) : icon ? (
        <span className="shrink-0 transition-transform duration-200 group-hover:scale-110">
          {icon}
        </span>
      ) : null}

      <span className="relative z-10 flex items-center gap-1">
        {children}
      </span>

      {badge && (
        <span className="ml-1.5 px-2 py-0.5 rounded-md text-[10px] font-metric font-bold uppercase tracking-wider bg-black/30 border border-white/20 text-white/90">
          {badge}
        </span>
      )}
    </>
  );

  if (href && !disabled && !isLoading) {
    return (
      <motion.div {...motionProps} className={fullWidth ? 'w-full' : 'inline-block'}>
        <Link
          href={href}
          className={`${baseClasses} ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
        >
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      {...motionProps}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
      disabled={disabled || isLoading}
      onClick={onClick}
      {...(props as any)}
    >
      {content}
    </motion.button>
  );
}
