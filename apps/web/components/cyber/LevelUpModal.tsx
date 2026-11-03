'use client';

import React from 'react';
import Image from 'next/image';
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
    try {
      confetti({
        particleCount: 100,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#c0c1ff', '#8083ff', '#4edea3', '#ffb95f'],
      });
    } catch (e) {}

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-[#0b0f19] border border-primary/30 rounded-3xl p-5 sm:p-8 shadow-[0_0_90px_rgba(128,131,255,0.25)] overflow-hidden my-auto">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-44 bg-gradient-to-b from-primary/20 via-primary-container/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Status Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-sm animate-spin-slow">sync</span>
            <span className="font-metric text-[11px] uppercase tracking-wider text-secondary font-bold">
              NEURAL LINK SYNCED • 99.8% PRECISION
            </span>
          </div>
          <div className="flex items-center gap-2 text-on-surface-variant font-metric text-[11px]">
            <span className="material-symbols-outlined text-tertiary text-sm">volume_up</span>
            <span className="uppercase tracking-wider">LEVEL_ASCENT_FANFARE.WAV</span>
            <span className="w-2 h-2 rounded-full bg-secondary inline-block animate-pulse" />
          </div>
        </div>

        {/* Hero Section: Mascot - Center Ascent Disc - Relic Trophy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-8">
          {/* Left: Companion Bot Speech & Portrait */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-metric text-xs font-bold text-tertiary uppercase flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">smart_toy</span>
                  CHIP-09 • ACADEMY BOT
                </span>
                <span className="text-[10px] font-metric text-secondary font-bold bg-secondary/15 px-2 py-0.5 rounded-full border border-secondary/30">
                  BURST: 114 WPM
                </span>
              </div>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                “Sensors detect hyper-sonic keystrokes! You broke the sound barrier on module #{level * 4}. You’re completely on fire!”
              </p>
            </div>

            {/* Mascot Image Card */}
            <div className="relative rounded-2xl overflow-hidden border border-primary/25 bg-gradient-to-b from-[#1a1f33] to-[#0d111d] aspect-[4/3] group shadow-inner">
              <Image
                src="/assets/cyber/chip-09-bot.png"
                alt="CHIP-09 Academy Bot Companion"
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between">
                <span className="text-[10px] font-metric font-bold uppercase tracking-wider text-secondary bg-black/60 px-2 py-1 rounded backdrop-blur-md border border-secondary/30">
                  COMPANION BOOST ACTIVE
                </span>
                <span className="text-[10px] font-metric font-bold uppercase tracking-wider text-primary bg-primary/20 px-2 py-1 rounded backdrop-blur-md border border-primary/40">
                  +150 XP SPONSOR
                </span>
              </div>
            </div>
          </div>

          {/* Center: Ascended Disc & Main Telemetry */}
          <div className="lg:col-span-4 flex flex-col items-center text-center">
            <span className="px-3 py-1 rounded-full bg-tertiary/15 border border-tertiary/40 font-metric text-[11px] font-bold text-tertiary uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">lock_open</span>
              RANK PROMOTION UNLOCKED
            </span>

            {/* Glowing Concentric Ascended Disc */}
            <div className="relative w-44 h-44 rounded-full border-4 border-primary/40 bg-gradient-to-b from-primary/10 via-[#121729] to-[#090c14] flex flex-col items-center justify-center shadow-[0_0_50px_rgba(128,131,255,0.4)] my-1">
              <div className="absolute inset-2 rounded-full border border-primary/20 border-dashed animate-spin-slow" />
              <span className="font-metric text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                ASCENDED TO
              </span>
              <div className="font-headline text-6xl font-black text-white tracking-tighter flex items-start">
                {level}
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary mt-2 ml-1" />
              </div>
              <span className="font-metric text-[10px] font-bold uppercase tracking-widest text-primary">
                LEVEL REACHED!
              </span>
            </div>

            <h2 className="font-headline text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary uppercase tracking-tight mt-4">
              {levelTitle}
            </h2>
            <p className="font-body text-xs text-on-surface-variant max-w-sm mt-2 leading-relaxed">
              Your neuro-reflex circuits have adapted to triple-digit cadence. The Academy database re-indexes your profile in Tier-IV.
            </p>

            {/* XP Milestone Bar */}
            <div className="w-full mt-4 bg-[#121726] border border-white/10 rounded-xl p-3">
              <div className="flex justify-between font-metric text-[11px] font-bold mb-1.5">
                <span className="text-on-surface-variant uppercase">XP MILESTONE</span>
                <span className="text-primary">4,200 / 5,000 XP</span>
              </div>
              <div className="h-2.5 rounded-full bg-black/60 overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-primary to-secondary w-[84%] rounded-full shadow-[0_0_12px_rgba(78,222,163,0.5)]" />
              </div>
              <span className="block font-metric text-[10px] text-on-surface-variant uppercase mt-1.5 tracking-wider">
                800 XP REMAINING UNTIL APEX LEVEL {level + 1}
              </span>
            </div>
          </div>

          {/* Right: Aegis of Velocity Relic Trophy */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="relative rounded-2xl overflow-hidden border border-tertiary/30 bg-gradient-to-b from-[#211a12] to-[#0f1118] aspect-[4/3] group shadow-inner">
              <Image
                src="/assets/cyber/aegis-trophy.png"
                alt="Aegis of Velocity Relic Trophy"
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
              <div className="absolute top-2.5 right-2.5">
                <span className="material-symbols-outlined text-tertiary text-2xl drop-shadow-[0_0_8px_rgba(255,185,95,0.8)]">
                  star
                </span>
              </div>
              <div className="absolute bottom-2.5 inset-x-2.5">
                <div className="flex items-center gap-1.5 text-tertiary font-headline font-bold text-sm">
                  <span className="material-symbols-outlined text-base">emoji_events</span>
                  Aegis of Velocity
                </div>
                <span className="font-metric text-[10px] uppercase text-on-surface-variant tracking-wider block">
                  RELIC TIED TO CADENCE TIER {level}
                </span>
              </div>
            </div>

            {/* Metric Telemetry Card */}
            <div className="bg-[#121726] border border-white/10 rounded-2xl p-3.5 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="font-metric text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">
                  METRIC TELEMETRY
                </span>
                <span className="font-metric text-[10px] font-bold text-primary bg-primary/15 px-2 py-0.5 rounded-full">
                  GLOBAL TOP 4.2%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-black/40 rounded-lg p-2 border border-white/5">
                  <span className="font-metric text-[10px] uppercase text-on-surface-variant block">ACCURACY FLOOR</span>
                  <span className="font-metric text-lg font-bold text-secondary">99.4%</span>
                </div>
                <div className="bg-black/40 rounded-lg p-2 border border-white/5">
                  <span className="font-metric text-[10px] uppercase text-on-surface-variant block">PEAK BURST</span>
                  <span className="font-metric text-lg font-bold text-tertiary">138 WPM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Section: 3 New Protocols Unlocked */}
        <div className="border-t border-white/10 pt-5 mb-6">
          <div className="text-center mb-4">
            <span className="font-metric text-[10px] uppercase tracking-widest text-primary font-bold flex items-center justify-center gap-1.5 mb-1">
              <span className="material-symbols-outlined text-sm">verified_user</span>
              ARSENAL UPGRADE COMPLETE
            </span>
            <h3 className="font-headline text-lg sm:text-xl font-bold text-white uppercase tracking-tight">
              3 NEW PROTOCOLS UNLOCKED AT LEVEL {level}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Protocol 1 */}
            <div className="bg-[#121726] rounded-xl p-4 border border-primary/20 flex flex-col justify-between hover:border-primary/50 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">speed</span>
                  </div>
                  <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-primary">
                    NEW GAME MODE
                  </span>
                </div>
                <h4 className="font-headline text-sm font-bold text-white mb-1">Overdrive Arena</h4>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                  High-velocity 120 WPM boss battles now open in Sector 7. Face off against hyper-fast autonomous typing sentient programs.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center gap-1.5 text-secondary font-metric text-[11px] font-bold uppercase">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                ACCESS GRANTED
              </div>
            </div>

            {/* Protocol 2 */}
            <div className="bg-[#121726] rounded-xl p-4 border border-secondary/20 flex flex-col justify-between hover:border-secondary/50 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">palette</span>
                  </div>
                  <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-secondary">
                    COSMETIC RIG
                  </span>
                </div>
                <h4 className="font-headline text-sm font-bold text-white mb-1">Cyberpunk Neon Skin</h4>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                  Vibrant mechanical keyboard skin with iridescent keycaps, luminescent cyan underglow, and reactive electric particle trails.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center gap-1.5 text-secondary font-metric text-[11px] font-bold uppercase">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                EQUIPPED TO WARDROBE
              </div>
            </div>

            {/* Protocol 3 */}
            <div className="bg-[#121726] rounded-xl p-4 border border-tertiary/20 flex flex-col justify-between hover:border-tertiary/50 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-tertiary/15 text-tertiary flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">bolt</span>
                  </div>
                  <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-tertiary">
                    PASSIVE BOOSTER
                  </span>
                </div>
                <h4 className="font-headline text-sm font-bold text-white mb-1">+5% XP Multiplier</h4>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                  Permanent system-wide telemetry booster. Stacks indefinitely onto daily quest streaks and sprint speed bonuses.
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center gap-1.5 text-tertiary font-metric text-[11px] font-bold uppercase">
                <span className="material-symbols-outlined text-sm">verified</span>
                PASSIVE ACTIVE
              </div>
            </div>
          </div>
        </div>

        {/* Action CTA Button */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <TactileButton
            variant="primary"
            size="lg"
            onClick={onClose}
            icon={<span className="material-symbols-outlined text-xl">military_tech</span>}
            className="w-full sm:w-auto min-w-[320px] justify-center text-sm uppercase tracking-wider"
          >
            CLAIM REWARDS & ADVANCE [ENTER ↵]
          </TactileButton>
        </div>

        {/* Bottom Sub-links */}
        <div className="flex items-center justify-center gap-6 mt-4 font-metric text-[11px] text-on-surface-variant">
          <button
            onClick={() => {
              if (typeof navigator !== 'undefined' && navigator.share) {
                navigator.share({ title: 'TypeQuest Level Up', text: `I reached Level ${level} in TypeQuest!` }).catch(() => {});
              }
            }}
            className="hover:text-primary transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">share</span>
            Broadcast Achievement
          </button>
          <span>•</span>
          <button onClick={onClose} className="hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">history</span>
            Review Replay Telemetry
          </button>
        </div>
      </div>
    </div>
  );
}