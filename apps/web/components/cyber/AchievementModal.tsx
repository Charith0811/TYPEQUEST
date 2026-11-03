'use client';

import React from 'react';
import confetti from 'canvas-confetti';
import { TactileButton } from './TactileButton';

export interface AchievementModalProps {
  title: string;
  description: string;
  tier?: string;
  xpReward?: number;
  bitsReward?: number;
  iconName?: string;
  onClose: () => void;
}

export function AchievementModal({
  title = 'SPEED OF LIGHT',
  description = 'Sustained triple-digit typing velocity for over 60 seconds with 98%+ precision. The neural core has recognized your mastery over the tactile plane.',
  tier = 'LEGENDARY • TIER IV',
  xpReward = 500,
  bitsReward = 100,
  iconName = 'electric_bolt',
  onClose,
}: AchievementModalProps) {
  React.useEffect(() => {
    try {
      confetti({
        particleCount: 75,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#c0c1ff', '#4edea3', '#ffb95f', '#8083ff'],
      });
    } catch (e) {}
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-xl bg-surface-container-lowest border border-primary/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(128,131,255,0.3)] overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-36 bg-gradient-to-b from-primary/30 via-secondary/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-sm">stars</span>
            <span className="font-metric text-xs uppercase tracking-widest text-tertiary font-bold">
              {tier}
            </span>
          </div>
          <span className="font-metric text-xs text-secondary font-bold uppercase">
            TELEMETRY VERIFIED
          </span>
        </div>

        {/* Holographic Badge Disc */}
        <div className="flex flex-col items-center text-center my-4">
          <div className="relative w-28 h-28 my-2 flex items-center justify-center">
            {/* Spinning SVG ring */}
            <svg className="absolute inset-0 w-full h-full animate-[spin_20s_linear_infinite]" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="8 6 12 4"
                className="text-primary-container"
              />
            </svg>
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center shadow-[0_0_30px_rgba(128,131,255,0.5)] z-10">
              <span className="material-symbols-outlined text-slate-950 text-4xl">
                {iconName}
              </span>
            </div>
          </div>

          <span className="font-metric text-xs uppercase tracking-widest text-primary font-bold mt-2">
            FEAT COMPLETED
          </span>
          <h2 className="font-headline text-3xl sm:text-4xl font-black text-white uppercase tracking-tight mt-1">
            {title}
          </h2>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant mt-2 max-w-md">
            {description}
          </p>
        </div>

        {/* Reward Ticker */}
        <div className="grid grid-cols-2 gap-3 my-6">
          <div className="bg-surface-container-low rounded-xl p-3.5 border border-primary/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-2xl">bolt</span>
            <div>
              <span className="font-metric text-[10px] text-on-surface-variant uppercase font-bold block">
                EXPERIENCE
              </span>
              <span className="font-metric text-lg font-black text-white">+{xpReward} XP</span>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-3.5 border border-secondary/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary text-2xl">diamond</span>
            <div>
              <span className="font-metric text-[10px] text-on-surface-variant uppercase font-bold block">
                CURRENCY
              </span>
              <span className="font-metric text-lg font-black text-white">+{bitsReward} BITS</span>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <TactileButton
            variant="primary"
            size="lg"
            onClick={onClose}
            icon={<span className="material-symbols-outlined text-xl">workspace_premium</span>}
            className="w-full sm:w-auto min-w-[240px]"
          >
            Claim & Equip Title
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
