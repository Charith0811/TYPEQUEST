'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TypingResult } from '@typequest/typing-engine';
import { RankCrest } from './RankCrest';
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
  levelNumber = 1,
}: LevelCompletedModalProps) {
  const { metrics, passedRequirements, mode } = result;
  const [animatedXp, setAnimatedXp] = useState(0);

  // Compute Rank & Stars from metrics
  let rank: 'S+' | 'S' | 'A' | 'B' | 'C' | 'D' = 'A';
  let stars = 2;
  let title = 'CYBER SCOUT';

  if (metrics.accuracy >= 98 && metrics.netWpm >= 65) {
    rank = 'S+';
    stars = 3;
    title = 'APEX CADET';
  } else if (metrics.accuracy >= 95 && metrics.netWpm >= 45) {
    rank = 'S';
    stars = 3;
    title = 'MASTER TYPIST';
  } else if (metrics.accuracy >= 90) {
    rank = 'A';
    stars = 2;
    title = 'CYBER SCOUT';
  } else if (metrics.accuracy >= 80) {
    rank = 'B';
    stars = 2;
    title = 'OPERATOR';
  } else {
    rank = 'C';
    stars = 1;
    title = 'TRAINEE';
  }

  // Animate XP counter
  useEffect(() => {
    let start = 0;
    const duration = 1200;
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
    .filter((k) => k.accuracy >= 95 && k.attempts >= 4)
    .slice(0, 4);
  const weakKeys = allKeys
    .filter((k) => k.errors > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3);

  const bitsAwarded = Math.max(10, Math.floor(xpAwarded / 5));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-surface-container-lowest border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden my-auto animate-fade-in">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-primary/10 blur-3xl pointer-events-none" />

        {/* Top Telemetry Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse" />
            <span className="font-metric text-xs uppercase tracking-widest text-secondary font-bold">
              SECTOR GRID SYNCHRONIZED
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-metric text-xs text-on-surface-variant font-bold uppercase">
              {metrics.incorrectKeystrokes === 0 ? '0 ERRORS DETECTED' : `${metrics.incorrectKeystrokes} MISTAKES`}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high border border-white/10 font-metric text-xs text-primary font-bold">
              {mode === 'lesson' ? `LEVEL ${levelNumber}` : 'SPEED TRIAL'}
            </span>
          </div>
        </div>

        {/* Hero Title */}
        <div className="text-center sm:text-left mb-6">
          <h2 className="font-headline text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white flex items-center justify-center sm:justify-start gap-2">
            {passedRequirements ? (
              <>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                  {mode === 'lesson' ? `LEVEL ${levelNumber} CLEARED!` : 'TRIAL COMPLETED!'}
                </span>
              </>
            ) : (
              <span className="text-amber-400">CHALLENGE INCOMPLETE</span>
            )}
          </h2>
          <p className="font-body text-sm sm:text-base text-on-surface-variant mt-1">
            <strong className="text-primary">{lessonTitle}</strong> •{' '}
            {passedRequirements
              ? 'Flawless terminal execution, Cyber Scout!'
              : 'Keep your cadence steady and re-attempt the module.'}
          </p>
        </div>

        {/* Main Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
          {/* Left Column: Holographic Rank Crest */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <RankCrest
              rank={rank}
              subtitle={title}
              stars={stars}
              headerText="TERMINAL TELEMETRY"
              subHeaderText={passedRequirements ? 'PERFECT RATING' : 'CADENCE TEST'}
            />

            {/* Synapse Key Review */}
            <div className="bg-surface-container-low rounded-xl p-4 border border-white/5">
              <div className="flex items-center justify-between font-metric text-[11px] font-bold text-on-surface-variant uppercase mb-3">
                <span>SYNAPSE KEY REVIEW</span>
                <span className="text-secondary">
                  {masteredKeys.length > 0 ? `${masteredKeys.length} MASTERED` : 'CALIBRATING'}
                </span>
              </div>
              <div className="flex items-center justify-around gap-2">
                {(masteredKeys.length > 0 ? masteredKeys : (allKeys.slice(0, 3) as any[])).map(
                  (k: any, i: number) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className="w-11 h-11 rounded-lg bg-surface-container-highest flex items-center justify-center font-metric text-lg font-bold text-primary shadow-[0_3px_0_#2F2EBE] border border-white/10">
                        {k.key === ' ' ? '␣' : k.key.toUpperCase()}
                      </div>
                      <span className="font-metric text-[10px] text-secondary font-bold">
                        {Math.round(k.accuracy)}%
                      </span>
                    </div>
                  )
                )}
                {weakKeys.length > 0 && (
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-11 h-11 rounded-lg bg-red-950/60 flex items-center justify-center font-metric text-lg font-bold text-error shadow-[0_3px_0_#690005] border border-red-500/20">
                      {weakKeys[0].key === ' ' ? '␣' : weakKeys[0].key.toUpperCase()}
                    </div>
                    <span className="font-metric text-[10px] text-error font-bold">FOCUS</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Telemetry Cards & XP Ticker */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            {/* XP & Rewards Banner */}
            <div className="bg-gradient-to-r from-primary-container/20 via-surface-container-low to-secondary/10 border border-primary/20 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                  <span className="material-symbols-outlined text-primary text-2xl">
                    local_fire_department
                  </span>
                </div>
                <div>
                  <span className="font-metric text-[10px] font-bold text-primary tracking-widest uppercase block">
                    REWARD SECURED
                  </span>
                  <span className="font-metric text-2xl font-black text-white">
                    +{animatedXp} <span className="text-sm font-bold text-primary">XP</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-container border border-white/10">
                <span className="material-symbols-outlined text-secondary text-lg">diamond</span>
                <span className="font-metric text-sm font-bold text-secondary">
                  +{bitsAwarded} BITS
                </span>
              </div>
            </div>

            {/* 3 Telemetry Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Card 1: WPM */}
              <div className="bg-surface-container-low rounded-xl p-4 border border-white/5 flex flex-col justify-between">
                <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                  VELOCITY
                </span>
                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-metric text-3xl font-extrabold text-primary">
                      {metrics.netWpm}
                    </span>
                    <span className="font-metric text-xs text-on-surface-variant uppercase">WPM</span>
                  </div>
                  <span className="font-metric text-[11px] text-secondary font-bold flex items-center gap-0.5 mt-0.5">
                    ↑ Peak: {metrics.grossWpm}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min(100, (metrics.netWpm / 100) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Card 2: Accuracy */}
              <div className="bg-surface-container-low rounded-xl p-4 border border-white/5 flex flex-col justify-between">
                <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                  PRECISION
                </span>
                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-metric text-3xl font-extrabold text-secondary">
                      {metrics.accuracy}%
                    </span>
                  </div>
                  <span className="font-metric text-[11px] text-on-surface-variant font-bold block mt-0.5">
                    {metrics.accuracy >= 95 ? 'Elite Accuracy' : 'Cadence Solid'}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full transition-all duration-1000"
                    style={{ width: `${metrics.accuracy}%` }}
                  />
                </div>
              </div>

              {/* Card 3: Rhythm & Consistency */}
              <div className="bg-surface-container-low rounded-xl p-4 border border-white/5 flex flex-col justify-between">
                <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                  RHYTHM CADENCE
                </span>
                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-metric text-3xl font-extrabold text-tertiary">
                      {metrics.consistency}%
                    </span>
                  </div>
                  <span className="font-metric text-[11px] text-tertiary font-bold block mt-0.5">
                    Burst Synced
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full bg-tertiary rounded-full transition-all duration-1000"
                    style={{ width: `${metrics.consistency}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Session Stats Micro-Bar */}
            <div className="bg-surface-container-low rounded-xl p-3 border border-white/5 flex items-center justify-between text-xs text-on-surface-variant font-metric">
              <span>Keystrokes: <strong className="text-white">{metrics.totalKeystrokes}</strong></span>
              <span>Errors: <strong className={metrics.incorrectKeystrokes > 0 ? 'text-error' : 'text-secondary'}>{metrics.incorrectKeystrokes}</strong></span>
              <span>Duration: <strong className="text-white">{metrics.elapsedSeconds}s</strong></span>
            </div>
          </div>
        </div>

        {/* Footer 3D Tactile Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
          <TactileButton
            variant="dark"
            onClick={onRetry}
            badge="[R]"
            icon={<span className="material-symbols-outlined text-lg">replay</span>}
            className="w-full sm:w-auto"
          >
            Replay Level
          </TactileButton>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {nextLessonHref ? (
              <TactileButton
                variant="primary"
                size="lg"
                href={nextLessonHref}
                badge="[SPACE]"
                icon={<span className="material-symbols-outlined text-xl">arrow_forward</span>}
                className="w-full sm:w-auto min-w-[240px]"
              >
                Next Challenge
              </TactileButton>
            ) : (
              <TactileButton
                variant="success"
                size="lg"
                href="/learn"
                icon={<span className="material-symbols-outlined text-xl">map</span>}
                className="w-full sm:w-auto min-w-[240px]"
              >
                Journey Path
              </TactileButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
