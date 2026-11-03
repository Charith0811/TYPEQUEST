'use client';

import React from 'react';
import { TypeQuestLogo } from './Logo';

interface BrandedLoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export function BrandedLoading({
  message = 'Loading your typing arena...',
  fullScreen = true,
}: BrandedLoadingProps) {
  const containerClass = fullScreen
    ? 'fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0F19] text-white p-4 transition-colors'
    : 'flex flex-col items-center justify-center p-12 text-white';

  return (
    <div className={containerClass}>
      <div className="relative flex flex-col items-center">
        {/* Subtle pulsing background aura */}
        <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-xl animate-pulse" />

        {/* Branded Logo Icon with subtle breathing animation */}
        <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-2xl shadow-indigo-500/40 border border-white/20 animate-bounce-subtle">
          <span className="font-mono text-4xl font-black text-white">Q</span>
        </div>

        {/* Wordmark */}
        <div className="relative z-10 mt-5 text-2xl font-black tracking-tight text-white">
          TYPE<span className="text-indigo-400">QUEST</span>
        </div>

        {/* Animated Progress Indicator */}
        <div className="relative z-10 mt-4 flex items-center gap-2">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-[pulse_1.5s_ease-in-out_infinite]" />
          </div>
        </div>

        {/* Status message */}
        <p className="relative z-10 mt-3 text-xs font-semibold text-slate-400 tracking-wide">
          {message}
        </p>
      </div>
    </div>
  );
}
