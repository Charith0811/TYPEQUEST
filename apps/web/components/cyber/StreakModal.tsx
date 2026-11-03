'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { TactileButton } from './TactileButton';

export interface StreakModalProps {
  streakDays: number;
  streakFreezeActive?: boolean;
  onClose: () => void;
}

export function StreakModal({
  streakDays = 15,
  streakFreezeActive = true,
  onClose,
}: StreakModalProps) {
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [claimed, setClaimed] = useState(false);

  React.useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.4 },
        colors: ['#ffb95f', '#f59e0b', '#ca8100', '#4edea3'],
      });
    } catch (e) {}
  }, []);

  const handleClaim = () => {
    setClaimed(true);
    try {
      confetti({
        particleCount: 100,
        spread: 120,
        origin: { y: 0.6 },
        colors: ['#ffb95f', '#4edea3', '#c0c1ff'],
      });
    } catch (e) {}
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const weekDays = [
    { day: 'MON', date: '17', speed: '88 WPM', completed: true },
    { day: 'TUE', date: '18', speed: '89 WPM', completed: true },
    { day: 'WED', date: '19', speed: '92 WPM', completed: true },
    { day: 'THU', date: '20', speed: '90 WPM', completed: true },
    { day: 'FRI', date: '21', speed: '95 WPM', completed: true },
    { day: 'SAT', date: '22', isToday: true, lockedIn: true },
    { day: 'SUN', date: '23', isLocked: true, reward: '+100 XP Mystery Box' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-5xl bg-[#0b0f19] border border-tertiary/30 rounded-3xl p-5 sm:p-8 shadow-[0_0_90px_rgba(255,185,95,0.25)] overflow-hidden my-auto">
        {/* Ambient Amber Flame Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-xl h-56 bg-gradient-to-b from-tertiary/25 via-tertiary-container/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-on-surface-variant hover:text-white hover:bg-white/10 transition-colors z-20"
        >
          <span className="material-symbols-outlined text-base">close</span>
        </button>

        {/* Hero Flame Graphic & Header */}
        <div className="flex flex-col items-center text-center mt-2 mb-6">
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 mb-2">
            <Image
              src="/assets/cyber/streak-flame.png"
              alt="Cyber Streak Flame"
              fill
              className="object-contain drop-shadow-[0_0_35px_rgba(255,185,95,0.6)] animate-pulse-slow"
              priority
            />
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 border border-secondary/30 font-metric text-[10px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              COMBO MULTIPLIER 2.5X
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-tertiary/15 border border-tertiary/30 font-metric text-[10px] font-bold text-tertiary uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
              CHRONO CADENCE SYNC
            </span>
          </div>

          <h2 className="font-headline text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
            {streakDays} DAY <span className="text-transparent bg-clip-text bg-gradient-to-r from-tertiary to-amber-400">STREAK!</span>
          </h2>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant max-w-lg mt-1.5 leading-relaxed">
            You’re in the <span className="text-secondary font-bold">Top 1%</span> of Daily Dedicated Typists! Practice verified and synchronized for today.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            <span className="px-3 py-1 rounded-full bg-[#121726] border border-white/10 font-metric text-[11px] text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary text-sm">shield</span>
              Streak Freeze Active <strong className="text-white">1/2 IN VAULT</strong>
            </span>
            <span className="px-3 py-1 rounded-full bg-[#121726] border border-white/10 font-metric text-[11px] text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-tertiary text-sm">schedule</span>
              Resets in <strong className="text-white">05h 42m</strong>
            </span>
          </div>
        </div>

        {/* Weekly Cadence Sequence Row */}
        <div className="bg-[#121726] rounded-2xl p-4 sm:p-5 border border-white/10 mb-6">
          <div className="flex items-center justify-between font-metric text-[11px] font-bold mb-3">
            <div>
              <span className="text-on-surface-variant uppercase tracking-widest text-[9px] block">CYCLE PROTOCOL</span>
              <span className="text-white font-headline text-sm sm:text-base">Weekly Cadence Sequence</span>
            </div>
            <span className="text-tertiary bg-tertiary/10 border border-tertiary/20 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider">
              6 OF 7 SESSIONS LOGGED
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-3">
            {weekDays.map((item) => {
              if (item.isToday) {
                return (
                  <div
                    key={item.day}
                    className="relative flex flex-col items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-[#2e2213] to-[#1a140a] border-2 border-tertiary shadow-[0_0_20px_rgba(255,185,95,0.4)]"
                  >
                    <span className="absolute -top-2.5 px-2 py-0.5 rounded-full bg-tertiary text-black font-metric font-black text-[9px] uppercase tracking-wider">
                      TODAY
                    </span>
                    <span className="font-metric text-[10px] uppercase text-tertiary font-bold mt-1">
                      {item.day}
                    </span>
                    <span className="font-headline text-base sm:text-lg font-black text-white">
                      {item.date}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-tertiary text-black flex items-center justify-center my-1 shadow-md">
                      <span className="material-symbols-outlined text-lg font-bold">check</span>
                    </div>
                    <span className="font-metric text-[9px] text-tertiary font-black uppercase tracking-wider flex items-center gap-0.5">
                      LOCKED IN 🔥
                    </span>
                  </div>
                );
              }

              if (item.isLocked) {
                return (
                  <div
                    key={item.day}
                    className="flex flex-col items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-black/40 border border-white/5 opacity-70"
                  >
                    <span className="font-metric text-[10px] uppercase text-on-surface-variant font-bold">
                      {item.day}
                    </span>
                    <span className="font-headline text-base sm:text-lg font-bold text-on-surface-variant">
                      {item.date}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/5 text-on-surface-variant flex items-center justify-center my-1 relative">
                      <span className="material-symbols-outlined text-sm">lock</span>
                      <span className="absolute -top-1 -right-1 text-xs">🎁</span>
                    </div>
                    <span className="font-metric text-[9px] text-tertiary font-bold uppercase text-center leading-tight">
                      Mystery Box
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={item.day}
                  className="flex flex-col items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-black/40 border border-white/5 hover:border-white/15 transition-colors"
                >
                  <span className="font-metric text-[10px] uppercase text-on-surface-variant font-bold">
                    {item.day}
                  </span>
                  <span className="font-headline text-base sm:text-lg font-bold text-white">
                    {item.date}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-tertiary/15 text-tertiary flex items-center justify-center my-1">
                    <span className="material-symbols-outlined text-base">local_fire_department</span>
                  </div>
                  <span className="font-metric text-[10px] text-secondary font-bold">
                    {item.speed}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lower Two Columns: Milestones & Habit Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          {/* Left Column: Upcoming Streak Milestones */}
          <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-metric text-[9px] uppercase tracking-widest text-secondary font-bold">
                  TACTILE HORIZON
                </span>
                <span className="material-symbols-outlined text-secondary text-base">military_tech</span>
              </div>
              <h3 className="font-headline text-sm sm:text-base font-bold text-white mb-3">
                Upcoming Streak Milestones
              </h3>

              {/* Milestone 1 */}
              <div className="bg-black/40 rounded-xl p-3 border border-white/5 mb-3 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">volume_up</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-metric text-[10px] font-bold text-primary uppercase">
                      DAY 20 • IN 5 DAYS
                    </span>
                    <span className="font-metric text-[10px] text-on-surface-variant font-bold">15/20</span>
                  </div>
                  <h4 className="font-headline text-xs font-bold text-white truncate">
                    Cyber Dragon Keyboard SFX Pack
                  </h4>
                  <p className="font-body text-[11px] text-on-surface-variant line-clamp-1 mt-0.5">
                    Mechanical switch sound profile with resonant laser bottom-out audio.
                  </p>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                    <div className="h-full bg-primary rounded-full w-[75%]" />
                  </div>
                </div>
              </div>

              {/* Milestone 2 */}
              <div className="bg-black/40 rounded-xl p-3 border border-white/5 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-tertiary/15 text-tertiary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">diamond</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-metric text-[10px] font-bold text-tertiary uppercase">
                      DAY 30 • MONTHLY RELIC
                    </span>
                    <span className="font-metric text-[10px] text-on-surface-variant font-bold">15/30</span>
                  </div>
                  <h4 className="font-headline text-xs font-bold text-white truncate">
                    Diamond Flame Badge & 500 Gems
                  </h4>
                  <p className="font-body text-[11px] text-on-surface-variant line-clamp-1 mt-0.5">
                    Permanent animated profile frame and high-tier currency deposit.
                  </p>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                    <div className="h-full bg-tertiary rounded-full w-[50%]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between font-metric text-[10px]">
              <span className="text-on-surface-variant flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-sm">bolt</span>
                Streaks above 14 days grant an ongoing +20% XP surge.
              </span>
              <span className="text-secondary font-bold uppercase tracking-wider bg-secondary/15 px-2 py-0.5 rounded">
                SURGE ACTIVE
              </span>
            </div>
          </div>

          {/* Right Column: Habit Analytics */}
          <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-metric text-[9px] uppercase tracking-widest text-tertiary font-bold">
                  TELEMETRY AGGREGATE
                </span>
                <span className="material-symbols-outlined text-tertiary text-base">insights</span>
              </div>
              <h3 className="font-headline text-sm sm:text-base font-bold text-white mb-3">
                Habit Analytics
              </h3>

              <div className="space-y-2.5">
                {/* Metric 1 */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center">
                      <span className="material-symbols-outlined text-base">keyboard</span>
                    </div>
                    <div>
                      <span className="font-metric text-[10px] text-on-surface-variant block uppercase">
                        Words Typed This Week
                      </span>
                      <span className="font-headline text-base font-bold text-white">14,850</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-secondary/15 text-secondary font-metric text-[10px] font-bold">
                    +2.4k vs LW
                  </span>
                </div>

                {/* Metric 2 */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-tertiary/15 text-tertiary flex items-center justify-center">
                      <span className="material-symbols-outlined text-base">timer</span>
                    </div>
                    <div>
                      <span className="font-metric text-[10px] text-on-surface-variant block uppercase">
                        Daily Practice Time Hit
                      </span>
                      <span className="font-headline text-base font-bold text-white">15 / 15 Min</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-tertiary/15 text-tertiary font-metric text-[10px] font-bold">
                    100% GOAL
                  </span>
                </div>

                {/* Metric 3 */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-base">speed</span>
                    </div>
                    <div>
                      <span className="font-metric text-[10px] text-on-surface-variant block uppercase">
                        Avg Streak Velocity
                      </span>
                      <span className="font-headline text-base font-bold text-white">91.2 WPM</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-primary/15 text-primary font-metric text-[10px] font-bold">
                    +14 WPM GAIN
                  </span>
                </div>
              </div>
            </div>

            {/* Reminder Toggle */}
            <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-base">notifications</span>
                <div>
                  <span className="font-headline text-xs font-bold text-white block">Daily Ping Reminders</span>
                  <span className="font-metric text-[10px] text-on-surface-variant">Tomorrow at 8:00 PM CST</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRemindersEnabled(!remindersEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                  remindersEnabled ? 'bg-secondary' : 'bg-white/20'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${
                    remindersEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Claim Reward Banner Footer */}
        <div className="bg-[#121726] border border-tertiary/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-tertiary/20 border border-tertiary/40 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined text-2xl">redeem</span>
            </div>
            <div>
              <h4 className="font-headline text-base font-bold text-white">
                Day {streakDays} Login Chest Unlocked
              </h4>
              <p className="font-body text-xs text-on-surface-variant">
                Tap to collect today’s allocated Bits, Streak XP, and Energy refill.
              </p>
            </div>
          </div>

          <TactileButton
            variant="amber"
            size="lg"
            onClick={handleClaim}
            disabled={claimed}
            icon={<span className="material-symbols-outlined text-xl">diamond</span>}
            className="w-full sm:w-auto min-w-[260px] justify-center uppercase font-black tracking-wider"
          >
            {claimed ? 'REWARDS SYNCED!' : 'CLAIM REWARD (+50 GEMS)'}
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
