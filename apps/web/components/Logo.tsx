'use client';

import React from 'react';
import Link from 'next/link';

interface LogoProps {
  variant?: 'full' | 'icon';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  href?: string;
  className?: string;
  withLink?: boolean;
}

export function TypeQuestLogo({
  variant = 'full',
  size = 'md',
  href = '/dashboard',
  className = '',
  withLink = true,
}: LogoProps) {
  const sizeMap = {
    sm: { icon: 'h-7 w-7', text: 'text-lg', badge: 'rounded-lg' },
    md: { icon: 'h-9 w-9', text: 'text-xl', badge: 'rounded-xl' },
    lg: { icon: 'h-12 w-12', text: 'text-2xl sm:text-3xl', badge: 'rounded-2xl' },
    xl: { icon: 'h-16 w-16', text: 'text-3xl sm:text-4xl', badge: 'rounded-3xl' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`inline-flex items-center gap-2.5 select-none group transition-transform ${className}`}>
      {/* Official Squircle Brand Icon */}
      <div
        className={`relative flex ${currentSize.icon} shrink-0 items-center justify-center overflow-hidden ${currentSize.badge} bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200 border border-white/20`}
      >
        <span className="font-mono font-black text-white leading-none tracking-tight">
          Q
        </span>
      </div>

      {/* Wordmark Typography */}
      {variant === 'full' && (
        <span className={`font-extrabold tracking-tight text-white ${currentSize.text} leading-none`}>
          TYPE<span className="text-indigo-400">QUEST</span>
        </span>
      )}
    </div>
  );

  if (withLink && href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
}
