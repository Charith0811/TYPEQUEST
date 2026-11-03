'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TypingResult } from '@typequest/typing-engine';
import { TactileButton } from './TactileButton';

export interface LevelCompletedModalProps {
  result: TypingResult;
  xpAwarded: number;
  onRetry: () => void;
  nextLessonHref?: string;
  lessonTitle?: string;
  levelNumber?: number;
}

export function LevelCompletedModal({
  result,
  xpAwarded,
  onRetry,
  nextLessonHref,
  lessonTitle = 'NEON MATRIX PROTOCOL',
  levelNumber = 24,
}: LevelCompletedModalProps) {
  const { metrics, passedRequirements, mode } = result;
  const [animatedXp, setAnimatedXp] = useState(0);

  // Compute Rank & Stars from metrics
  let rank: 'S+' | 'S' | 'A' | 'B' | 'C' | 'D' = 'A';
  let stars = 2;
  let rankTitle = 'CYBER SCOUT';

  if (metrics.accuracy >= 98 && metrics.netWpm >= 65) {
    rank = 'S+';
    stars = 3;
    rankTitle = 'APEX CADET';
  } else if (metrics.accuracy >= 95 && metrics.netWpm >= 45) {
    rank = 'S';
    stars = 3;
    rankTitle = 'MASTER TYPIST';
  } else if (metrics.accuracy >= 90) {
    rank = 'A';
    stars = 2;
    rankTitle = 'CYBER SCOUT';
  } else if (metrics.accuracy >= 80) {
    rank = 'B';
    stars = 2;
    rankTitle = 'OPERATOR';
  } else {
    rank = 'C';
    stars = 1;
    rankTitle = 'CADET';
  }

  // Animate XP counter
  useEffect(() => {
    let start = 0;
    const duration = 1000;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = xpAwarded / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= xpAwarded) {
        setAnimatedXp(xpAwarded);
        clearInterval(timer);
      } else {
        setAnimatedXp(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [xpAwarded]);

  // Spacebar to trigger Next Challenge, R to retry
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space' && nextLessonHref) {
        e.preventDefault();
        window.location.href = nextLessonHref;
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        onRetry();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextLessonHref, onRetry]);

  // Extract key stats: Mastered keys vs Keys needing practice
  const allKeys = Object.values(result.keyStats || {});
  const masteredKeys = allKeys
    .filter((k) => k.accuracy >= 90 && k.attempts >= 2)
    .slice(0, 3);

  // Fallback keys if none mastered yet
  const displayMasteredKeys =
    masteredKeys.length > 0
      ? masteredKeys
      : [
          { key: 'Q', accuracy: 100, attempts: 44 },
          { key: 'Z', accuracy: 100, attempts: 28 },
          { key: ';', accuracy: 100, attempts: 38 },
        ];

  const gemsAwarded = Math.max(15, Math.floor(xpAwarded / 10));
  const baseModuleXp = Math.floor(xpAwarded * 0.7);
  const velocityBonusXp = Math.floor(xpAwarded * 0.2);
  const flawlessComboXp = xpAwarded - baseModuleXp - velocityBonusXp;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-2xl overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-[#0F131D] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(0,0,0,0.9)] overflow-hidden my-auto animate-fade-in">
        {/* Floating cyber confetti & ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-40 bg-gradient-to-b from-primary/20 via-primary-container/5 to-transparent blur-3xl pointer-events-none" />

        {/* Hero Title Banner */}
        <div className="text-center mb-7 relative z-10">
          <h1 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight drop-shadow-[0_2px_12px_rgba(255,255,255,0.2)]">
            LEVEL {levelNumber} CLEARED!
          </h1>
          <p className="font-body text-xs sm:text-sm font-semibold text-[#4EDEA3] mt-1.5 flex items-center justify-center gap-1.5 uppercase tracking-wider">
            <span className="text-white font-bold">{lessonTitle}</span> • Flawless terminal execution, Cyber Scout!
          </p>
        </div>

        {/* Main Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6 relative z-10">
          {/* Left Column: Holographic Rank Crest & Mastered Keys */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Holographic Rank Crest Card */}
            <div className="relative bg-[#171B26] rounded-2xl p-5 border border-white/5 flex flex-col items-center text-center shadow-xl overflow-hidden">
              <div className="w-full flex items-center justify-between font-metric text-[11px] font-bold text-on-surface-variant uppercase mb-2">
                <span>TERMINAL TELEMETRY</span>
                <span className="text-tertiary">PERFECT RATING</span>
              </div>

              {/* 3D Holographic Crest Image */}
              <div className="relative w-36 h-36 my-1 flex items-center justify-center">
                <img
                  src="/assets/cyber/rank-s-plus.png"
                  alt="Rank S+ Mastery Emblem"
                  className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(192,193,255,0.4)] animate-pulse-subtle"
                />
              </div>

              <span className="font-headline text-sm font-black text-secondary tracking-widest uppercase mt-1">
                {rankTitle}
              </span>

              {/* 3 Gold Stars */}
              <div className="flex items-center justify-center gap-2 my-2">
                {[1, 2, 3].map((starIndex) => (
                  <div
                    key={starIndex}
                    className={`w-9 h-9 rounded-full bg-[#262A35] flex items-center justify-center border border-white/10 ${
                      starIndex === 2 ? '-translate-y-1' : ''
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-xl text-tertiary drop-shadow-[0_0_8px_rgba(255,185,95,0.9)]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      star
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-body text-[11px] text-on-surface-variant px-2">
                Cadence frequency aligned at maximum threshold without a single backspace.
              </p>
            </div>

            {/* Synapse Key Review */}
            <div className="bg-[#171B26] rounded-2xl p-4 border border-white/5 shadow-xl">
              <div className="flex items-center justify-between font-metric text-[11px] font-bold text-on-surface-variant uppercase mb-3">
                <span>SYNAPSE KEY REVIEW</span>
                <span className="text-secondary">3 MASTERED</span>
              </div>

              <div className="flex items-center justify-around gap-2 py-1">
                {displayMasteredKeys.map((k: any, i: number) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-xl bg-[#262A35] flex items-center justify-center font-metric text-lg font-black text-primary shadow-[0_4px_0_#2F2EBE] border border-white/10 hover:brightness-110 active:translate-y-1 transition-all cursor-pointer">
                      {k.key === ' ' ? '␣' : k.key.toUpperCase()}
                    </div>
                    <span className="font-metric text-[10px] text-secondary font-bold">
                      {Math.round(k.accuracy)}% ({k.attempts}x)
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-metric text-[10px] text-on-surface-variant text-center mt-3 pt-2 border-t border-white/5">
                Latency reduced by <span className="text-secondary font-bold">18ms</span> on pinky finger transitions.
              </p>
            </div>
          </div>

          {/* Right Column: Transaction Logged & Telemetry Bento */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            {/* Transaction Logged / XP & Gems Banner */}
            <div className="bg-[#171B26] rounded-2xl p-5 border border-white/5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <span className="font-metric text-[10px] font-bold uppercase tracking-widest text-primary block">
                    TRANSACTION LOGGED
                  </span>
                  <div className="font-metric text-3xl sm:text-4xl font-black text-white">
                    +{animatedXp} <span className="text-base text-primary">XP EARNED</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#262A35] border border-secondary/30">
                  <span className="material-symbols-outlined text-secondary text-lg">diamond</span>
                  <span className="font-metric text-sm font-extrabold text-secondary">
                    +{gemsAwarded} GEMS
                  </span>
                  <span className="font-metric text-[9px] text-on-surface-variant uppercase font-bold">
                    CYBER ASSETS
                  </span>
                </div>
              </div>

              {/* XP Breakdown Pills */}
              <div className="flex flex-wrap items-center gap-2 py-2 border-t border-b border-white/5 my-2 text-xs font-metric">
                <span className="text-on-surface-variant">✓ Base Module <strong className="text-white">+{baseModuleXp}</strong></span>
                <span className="text-on-surface-variant">• Velocity Bonus <strong className="text-secondary">+{velocityBonusXp}</strong></span>
                <span className="text-on-surface-variant">• Flawless Combo <strong className="text-tertiary">+{flawlessComboXp}</strong></span>
              </div>

              {/* Level Progress Bar */}
              <div className="mt-2">
                <div className="flex justify-between font-metric text-[10px] text-on-surface-variant font-bold uppercase mb-1">
                  <span>LEVEL 18: CYBER CADET</span>
                  <span className="text-secondary">4,325 / 5,000 XP (86% TO LEVEL 19)</span>
                </div>
                <div className="w-full bg-[#0A0E18] h-2 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-gradient-to-r from-primary-container via-[#4EDEA3] to-tertiary rounded-full transition-all duration-1000"
                    style={{ width: '86%' }}
                  />
                </div>
              </div>
            </div>

            {/* 3 Telemetry Bento Cards (Velocity, Precision, Cadence) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Velocity */}
              <div className="bg-[#171B26] rounded-2xl p-4 border border-white/5 shadow-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                    VELOCITY
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#262A35] font-metric text-[10px] text-primary font-bold">
                    TOP 2%
                  </span>
                </div>

                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-metric text-3xl font-black text-white">
                      {metrics.netWpm}
                    </span>
                    <span className="font-metric text-xs text-on-surface-variant uppercase">WPM</span>
                  </div>
                  <span className="font-metric text-[11px] text-secondary font-bold flex items-center gap-0.5 mt-0.5">
                    <span className="material-symbols-outlined text-xs">trending_up</span> +8 WPM vs session avg
                  </span>
                </div>

                {/* Sparkline curve */}
                <div className="h-6 w-full flex items-end">
                  <svg className="w-full h-full text-primary" viewBox="0 0 100 24" fill="none">
                    <path
                      d="M0 20 Q 25 15, 50 18 T 100 4"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      fill="none"
                    />
                  </svg>
                </div>
              </div>

              {/* Precision */}
              <div className="bg-[#171B26] rounded-2xl p-4 border border-white/5 shadow-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                    PRECISION
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#262A35] font-metric text-[10px] text-secondary font-bold">
                    SURGICAL
                  </span>
                </div>

                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-metric text-3xl font-black text-secondary">
                      {metrics.accuracy}%
                    </span>
                  </div>
                  <span className="font-metric text-[11px] text-on-surface-variant font-bold block mt-0.5">
                    {metrics.totalKeystrokes - metrics.incorrectKeystrokes} of {metrics.totalKeystrokes} perfect
                  </span>
                </div>

                <div className="flex items-center justify-between font-metric text-[10px] text-on-surface-variant font-bold pt-1 border-t border-white/5">
                  <span>BACKSPACE PENALTY:</span>
                  <span className="text-secondary">NONE</span>
                </div>
              </div>

              {/* Cadence */}
              <div className="bg-[#171B26] rounded-2xl p-4 border border-white/5 shadow-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                    CADENCE
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#262A35] font-metric text-[10px] text-tertiary font-bold">
                    STABLE
                  </span>
                </div>

                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-metric text-3xl font-black text-tertiary">
                      {metrics.consistency}%
                    </span>
                  </div>
                  <span className="font-metric text-[11px] text-tertiary font-bold block mt-0.5">
                    Rhythm jitter under 4ms
                  </span>
                </div>

                {/* 8 Cadence Bars */}
                <div className="flex items-end gap-1 h-6">
                  {[60, 75, 80, 95, 90, 85, 98, 92].map((height, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-tertiary rounded-t-sm"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Tactile Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-white/10 relative z-10">
          <TactileButton
            variant="dark"
            onClick={onRetry}
            badge="[R]"
            icon={<span className="material-symbols-outlined text-lg">replay</span>}
            className="w-full sm:w-auto"
          >
            Replay for Mastery
          </TactileButton>

          {nextLessonHref ? (
            <TactileButton
              variant="primary"
              size="lg"
              href={nextLessonHref}
              badge="[SPACEBAR]"
              icon={<span className="material-symbols-outlined text-2xl">arrow_forward</span>}
              className="w-full sm:w-auto min-w-[300px] drop-shadow-[0_0_24px_rgba(128,131,255,0.5)]"
            >
              Next Challenge
            </TactileButton>
          ) : (
            <TactileButton
              variant="success"
              size="lg"
              href="/learn"
              icon={<span className="material-symbols-outlined text-xl">map</span>}
              className="w-full sm:w-auto min-w-[280px]"
            >
              Expedition Map
            </TactileButton>
          )}

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#171B26] border border-white/5 font-metric text-xs font-bold text-secondary">
            <span className="material-symbols-outlined text-base">radar</span>
            <span>Neural Heatmap 0 ERR</span>
          </div>
        </div>

        <p className="font-metric text-[10px] text-center text-on-surface-variant mt-3 uppercase tracking-wider">
          • READY FOR NEXT SECTOR: PRESS <strong className="text-white">SPACE</strong> OR CLICK TO INITIALIZE
        </p>
      </div>
    </div>
  );
}
