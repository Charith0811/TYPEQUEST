'use client';

import React from 'react';
import confetti from 'canvas-confetti';
import { TactileButton } from './TactileButton';

export interface LevelUpModalProps {
  level: number;
  levelTitle?: string;
  onClose: () => void;
}

export function LevelUpModal({
  level,
  levelTitle = 'CYBER VELOCITY WIZARD',
  onClose,
}: LevelUpModalProps) {
  React.useEffect(() => {
    // Launch celebratory cyber confetti
    try {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#c0c1ff', '#8083ff', '#4edea3', '#ffb95f'],
      });
    } catch (e) {}
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-2xl bg-surface-container-lowest border border-primary/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(128,131,255,0.3)] overflow-hidden">
        {/* Ambient Top Burst Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 bg-gradient-to-b from-primary/30 via-primary-container/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Sync Status */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-sm">sync</span>
            <span className="font-metric text-xs uppercase tracking-widest text-secondary font-bold">
              NEURAL LINK SYNCED • LEVEL ASCENT
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/40 font-metric text-xs text-primary font-bold">
            LEVEL {level}
          </span>
        </div>

        {/* Academy Bot Mascot Message */}
        <div className="bg-surface-container-low rounded-2xl p-4 border border-white/5 flex items-start gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
            <span className="material-symbols-outlined text-primary text-xl">smart_toy</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-metric text-xs font-bold text-primary uppercase">
                CHIP-09 • ACADEMY BOT
              </span>
              <span className="text-[10px] text-on-surface-variant font-metric">SYSTEM BROADCAST</span>
            </div>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant mt-1">
              “Sensors detect hyper-sonic keystrokes! You broke the sound barrier and advanced to Level {level}. Your neural link has been upgraded!”
            </p>
          </div>
        </div>

        {/* Level Ascent Hero Header */}
        <div className="text-center my-6">
          <span className="font-metric text-xs uppercase tracking-widest text-tertiary font-bold block mb-1">
            ASCENT PROTOCOL COMPLETE
          </span>
          <h2 className="font-headline text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary uppercase tracking-tight">
            {levelTitle}
          </h2>
          <p className="font-metric text-xs uppercase tracking-widest text-secondary font-bold mt-2">
            3 NEW PROTOCOLS UNLOCKED AT LEVEL {level}
          </p>
        </div>

        {/* Unlocked Protocols Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <div className="bg-surface-container-low rounded-xl p-4 border border-secondary/20 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-lg bg-secondary/15 flex items-center justify-center mb-2 text-secondary">
              <span className="material-symbols-outlined text-2xl">bolt</span>
            </div>
            <span className="font-headline text-sm font-bold text-white">Overdrive Arena</span>
            <span className="font-metric text-[10px] text-secondary mt-1 uppercase font-bold">
              New Typing Mode
            </span>
          </div>

          <div className="bg-surface-container-low rounded-xl p-4 border border-primary/20 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center mb-2 text-primary">
              <span className="material-symbols-outlined text-2xl">palette</span>
            </div>
            <span className="font-headline text-sm font-bold text-white">Cyberpunk Neon Skin</span>
            <span className="font-metric text-[10px] text-primary mt-1 uppercase font-bold">
              Exclusive Theme
            </span>
          </div>

          <div className="bg-surface-container-low rounded-xl p-4 border border-tertiary/20 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-lg bg-tertiary/15 flex items-center justify-center mb-2 text-tertiary">
              <span className="material-symbols-outlined text-2xl">stars</span>
            </div>
            <span className="font-headline text-sm font-bold text-white">+5% XP Multiplier</span>
            <span className="font-metric text-[10px] text-tertiary mt-1 uppercase font-bold">
              Passive Bonus
            </span>
          </div>
        </div>

        {/* CTA Claim Button */}
        <div className="flex justify-center">
          <TactileButton
            variant="primary"
            size="lg"
            onClick={onClose}
            icon={<span className="material-symbols-outlined text-xl">check_circle</span>}
            className="w-full sm:w-auto min-w-[280px]"
          >
            Equip Rewards & Continue
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
