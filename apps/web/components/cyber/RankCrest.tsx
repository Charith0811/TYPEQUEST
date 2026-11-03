'use client';

import React from 'react';

export interface RankCrestProps {
  rank?: 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';
  subtitle?: string;
  stars?: number; // 0 to 3
  size?: 'sm' | 'md' | 'lg';
  headerText?: string;
  subHeaderText?: string;
}

export function RankCrest({
  rank = 'S+',
  subtitle,
  stars = 3,
  size = 'md',
  headerText = 'TERMINAL TELEMETRY',
  subHeaderText = 'PERFECT RATING',
}: RankCrestProps) {
  const defaultSubtitles: Record<string, string> = {
    'S+': 'APEX CADET',
    S: 'MASTER OPERATOR',
    A: 'CYBER SCOUT',
    B: 'TECH SPECIALIST',
    C: 'TERMINAL NOVICE',
    D: 'TRAINEE CADET',
  };

  const resolvedSubtitle = subtitle || defaultSubtitles[rank] || 'OPERATOR';

  const rankColorClasses: Record<string, { text: string; glow: string }> = {
    'S+': {
      text: 'text-tertiary drop-shadow-[0_0_16px_rgba(255,185,95,0.8)]',
      glow: 'shadow-[inset_0_2px_12px_rgba(255,185,95,0.3)]',
    },
    S: {
      text: 'text-secondary drop-shadow-[0_0_16px_rgba(78,222,163,0.8)]',
      glow: 'shadow-[inset_0_2px_12px_rgba(78,222,163,0.3)]',
    },
    A: {
      text: 'text-primary drop-shadow-[0_0_16px_rgba(192,193,255,0.8)]',
      glow: 'shadow-[inset_0_2px_12px_rgba(192,193,255,0.3)]',
    },
    B: {
      text: 'text-indigo-400 drop-shadow-[0_0_12px_rgba(99,102,241,0.6)]',
      glow: 'shadow-[inset_0_2px_10px_rgba(99,102,241,0.2)]',
    },
    C: {
      text: 'text-slate-300',
      glow: 'shadow-[inset_0_1px_6px_rgba(255,255,255,0.1)]',
    },
    D: {
      text: 'text-slate-400',
      glow: '',
    },
  };

  const currentTheme = rankColorClasses[rank] || rankColorClasses['A'];

  const discDimensions = {
    sm: { container: 'w-28 h-28', disc: 'w-20 h-20', text: 'text-3xl' },
    md: { container: 'w-40 h-40', disc: 'w-28 h-28', text: 'text-4xl' },
    lg: { container: 'w-48 h-48', disc: 'w-36 h-36', text: 'text-5xl' },
  }[size];

  return (
    <div className="relative bg-surface-container-low rounded-2xl p-5 sm:p-6 flex flex-col items-center text-center overflow-hidden border border-white/5 shadow-2xl">
      <div className="absolute inset-0 bg-gradient-to-b from-primary-container/10 via-transparent to-transparent pointer-events-none" />

      {/* Top telemetry tags */}
      <div className="w-full flex items-center justify-between font-metric text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
        <span>{headerText}</span>
        <span className="text-tertiary">{subHeaderText}</span>
      </div>

      {/* Pulsing Holographic Ring with Rank Letter */}
      <div className={`relative ${discDimensions.container} my-2 flex items-center justify-center`}>
        {/* Rotating SVG Tech Rings */}
        <svg className="absolute inset-0 w-full h-full animate-[spin_24s_linear_infinite]" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r="74"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 8"
            className="text-surface-container-highest"
          />
          <circle
            cx="80"
            cy="80"
            r="66"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray="24 60 120 40"
            opacity="0.8"
            className="text-primary-container"
          />
          <circle
            cx="80"
            cy="80"
            r="58"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="8 8"
            opacity="0.6"
            className="text-secondary"
          />
        </svg>

        {/* Glow Disc */}
        <div
          className={`${discDimensions.disc} rounded-full bg-surface-container-high flex flex-col items-center justify-center ${currentTheme.glow} z-10`}
        >
          <span className="font-metric text-[10px] font-bold text-primary tracking-widest uppercase">
            RANK
          </span>
          <span className={`font-metric font-extrabold ${discDimensions.text} ${currentTheme.text} leading-none`}>
            {rank}
          </span>
          <span className="font-metric text-[9px] font-bold text-secondary mt-0.5 tracking-wider uppercase">
            {resolvedSubtitle}
          </span>
        </div>
      </div>

      {/* 3 Sequenced Glowing Gold Stars */}
      <div className="flex items-center justify-center gap-2 mt-2 mb-2">
        {[1, 2, 3].map((starIndex) => {
          const isFilled = starIndex <= stars;
          const isCenter = starIndex === 2;
          return (
            <div
              key={starIndex}
              className={`${
                isCenter ? 'w-11 h-11 -translate-y-1' : 'w-9 h-9'
              } rounded-full bg-surface-container-high flex items-center justify-center border border-white/5 shadow-md transition-transform hover:scale-110`}
            >
              <span
                className={`material-symbols-outlined ${
                  isCenter ? 'text-2xl' : 'text-xl'
                } ${
                  isFilled
                    ? 'text-tertiary drop-shadow-[0_0_10px_rgba(255,185,95,0.9)]'
                    : 'text-slate-600'
                }`}
                style={{ fontVariationSettings: `'FILL' ${isFilled ? 1 : 0}` }}
              >
                star
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
