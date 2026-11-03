'use client';

import React from 'react';
import confetti from 'canvas-confetti';
import { TactileButton } from './TactileButton';

export interface StreakModalProps {
  streakDays: number;
  streakFreezeActive?: boolean;
  onClose: () => void;
}

export function StreakModal({
  streakDays,
  streakFreezeActive = true,
  onClose,
}: StreakModalProps) {
  React.useEffect(() => {
    try {
      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ffb95f', '#f59e0b', '#ca8100', '#4edea3'],
      });
    } catch (e) {}
  }, []);

  const daysOfWeek = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  // Active today is current day index (0-6)
  const currentDayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-2xl bg-surface-container-lowest border border-tertiary/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(255,185,95,0.25)] overflow-hidden">
        {/* Ambient Amber Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-36 bg-gradient-to-b from-tertiary/30 via-tertiary-container/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-lg">local_fire_department</span>
            <span className="font-metric text-xs uppercase tracking-widest text-tertiary font-bold">
              COMBO MULTIPLIER 2.5X • CHRONO CADENCE
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-tertiary/15 border border-tertiary/30 font-metric text-xs text-tertiary font-bold">
            <span className="material-symbols-outlined text-sm">shield</span>
            <span>Streak Freeze Active</span>
          </div>
        </div>

        {/* Main Hero Flame Section */}
        <div className="flex flex-col items-center text-center my-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-tertiary-container to-tertiary flex items-center justify-center shadow-[0_0_30px_rgba(255,185,95,0.6)] mb-3 animate-bounce-subtle">
            <span className="material-symbols-outlined text-slate-950 text-5xl">
              local_fire_department
            </span>
          </div>
          <h2 className="font-headline text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
            {streakDays} DAY STREAK!
          </h2>
          <p className="font-body text-sm sm:text-base text-on-surface-variant mt-1 max-w-md">
            You're in the top tier of daily dedicated typists! Practice synchronized and verified for today.
          </p>
        </div>

        {/* Weekly Cadence Sequence */}
        <div className="bg-surface-container-low rounded-2xl p-4 border border-white/5 my-6">
          <div className="flex items-center justify-between font-metric text-[11px] font-bold text-on-surface-variant uppercase mb-3">
            <span>WEEKLY CADENCE SEQUENCE</span>
            <span className="text-secondary">CYCLE PROTOCOL</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {daysOfWeek.map((day, idx) => {
              const isPassed = idx <= currentDayIndex;
              const isToday = idx === currentDayIndex;
              return (
                <div
                  key={day}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border ${
                    isToday
                      ? 'bg-tertiary/20 border-tertiary/50 shadow-[0_0_12px_rgba(255,185,95,0.4)]'
                      : isPassed
                      ? 'bg-secondary/15 border-secondary/30'
                      : 'bg-surface-container border-white/5 opacity-60'
                  }`}
                >
                  <span className="font-metric text-[10px] font-bold text-on-surface-variant">
                    {day}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      isToday
                        ? 'bg-tertiary text-slate-950'
                        : isPassed
                        ? 'bg-secondary text-slate-950'
                        : 'bg-surface-container-high text-slate-600'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm font-bold">
                      {isPassed ? 'check' : 'lock'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Streak Reward Card */}
        <div className="bg-gradient-to-r from-tertiary/20 via-surface-container-low to-secondary/10 border border-tertiary/30 rounded-2xl p-4 flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-tertiary/20 flex items-center justify-center border border-tertiary/40">
              <span className="material-symbols-outlined text-tertiary text-2xl">
                card_giftcard
              </span>
            </div>
            <div>
              <span className="font-metric text-[10px] font-bold text-tertiary tracking-widest uppercase block">
                DAILY CADENCE REWARD
              </span>
              <span className="font-headline text-base font-bold text-white">
                Day {streakDays} Login Chest Unlocked
              </span>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-surface-container font-metric text-xs font-bold text-tertiary border border-white/10">
            +100 XP / +25 BITS
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <TactileButton
            variant="amber"
            size="lg"
            onClick={onClose}
            icon={<span className="material-symbols-outlined text-xl">local_fire_department</span>}
            className="w-full sm:w-auto min-w-[280px]"
          >
            Keep The Flame Burning
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
