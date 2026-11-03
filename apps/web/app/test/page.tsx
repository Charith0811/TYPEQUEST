'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TypingArena } from '@/components/TypingArena';
import { PageTransition } from '@/components/animation/PageTransition';
import { ScrollReveal } from '@/components/animation/ScrollReveal';
import { CyberVideoHero } from '@/components/animation/CyberVideoHero';
import { BackToTop } from '@/components/animation/BackToTop';

const TEST_PROMPTS: Record<string, string[]> = {
  general: [
    'The quick brown fox jumps over the lazy dog while curious minds build habits through daily persistence.',
    'Speed and rhythm are natural byproducts of relaxed accuracy; whenever tension creeps into your wrists, take a slow breath.',
    'True mastery of the keyboard transforms words from conscious mechanical actions into seamless thoughts on the screen.',
    'Great programmers and authors spend years training their reflexes so that complex logic flows effortlessly from brain to fingertip.',
    'Consistency matters more than sporadic intensity when learning muscle memory; ten focused minutes each day outpaces hours of fatigued cramming.',
  ],
  quotes: [
    'Success is not final, failure is not fatal: it is the courage to continue that counts in the long journey.',
    'Do not wait to strike till the iron is hot, but make it hot by striking with relentless clarity and drive.',
    'In the middle of difficulty lies opportunity; every error made during practice teaches your fingers where to rest.',
  ],
  code: [
    'const calculateWpm = (chars: number, minutes: number): number => Math.round((chars / 5) / minutes);',
    'export async function fetchUserData(id: string): Promise<User> { return await api.get(`/users/${id}`); }',
    'if (accuracy >= 95 && wpm >= targetWpm) { unlockNextStage(); grantRewardXp(50); }',
  ],
};

export default function SpeedTestPage() {
  const [duration, setDuration] = useState<number>(60);
  const [category, setCategory] = useState<'general' | 'quotes' | 'code'>('general');
  const [testText, setTestText] = useState<string>(TEST_PROMPTS.general[0]);

  const handleDurationChange = (d: number) => {
    setDuration(d);
    shufflePrompt(category);
  };

  const handleCategoryChange = (cat: 'general' | 'quotes' | 'code') => {
    setCategory(cat);
    shufflePrompt(cat);
  };

  const shufflePrompt = (cat: 'general' | 'quotes' | 'code') => {
    const list = TEST_PROMPTS[cat];
    const picked = list[Math.floor(Math.random() * list.length)];
    setTestText(picked);
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <PageTransition className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Ambient Video Hero Banner */}
        <ScrollReveal direction="down" className="mb-6">
          <CyberVideoHero
            title="Official Speed Trial"
            subtitle="Synchronize your velocity and accuracy under official tournament timer conditions with live cadence telemetry."
            className="min-h-[140px]"
          />
        </ScrollReveal>

        {/* Controls Bar */}
        <ScrollReveal direction="up" delay={0.1} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-primary border border-white/10 mb-1">
              <span className="material-symbols-outlined text-sm">speed</span>
              <span>BENCHMARK SPEED TRIAL</span>
            </div>
            <p className="font-metric text-xs text-on-surface-variant uppercase font-bold tracking-wider">
              {duration}S CADENCE SPRINT • {category.toUpperCase()} PROTOCOL
            </p>
          </div>

          {/* Time & Category Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Duration Buttons */}
            <div className="flex rounded-2xl bg-surface-container-low border border-white/10 p-1">
              {[15, 30, 60, 120].map((t) => (
                <button
                  key={t}
                  onClick={() => handleDurationChange(t)}
                  className={`px-3.5 py-1.5 rounded-xl font-metric text-xs font-bold transition-all cursor-pointer ${
                    duration === t
                      ? 'btn-tactile-primary text-white shadow-tactile-primary'
                      : 'text-on-surface-variant hover:text-white'
                  }`}
                >
                  {t}S
                </button>
              ))}
            </div>

            {/* Category Buttons */}
            <div className="flex rounded-2xl bg-surface-container-low border border-white/10 p-1">
              <button
                onClick={() => handleCategoryChange('general')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-headline text-xs font-bold uppercase transition-all cursor-pointer ${
                  category === 'general'
                    ? 'btn-tactile-primary text-white shadow-tactile-primary'
                    : 'text-on-surface-variant hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">menu_book</span> Prose
              </button>
              <button
                onClick={() => handleCategoryChange('code')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-headline text-xs font-bold uppercase transition-all cursor-pointer ${
                  category === 'code'
                    ? 'btn-tactile-primary text-white shadow-tactile-primary'
                    : 'text-on-surface-variant hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">code</span> Code
              </button>
              <button
                onClick={() => handleCategoryChange('quotes')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-headline text-xs font-bold uppercase transition-all cursor-pointer ${
                  category === 'quotes'
                    ? 'btn-tactile-primary text-white shadow-tactile-primary'
                    : 'text-on-surface-variant hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-sm">format_quote</span> Quotes
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Live Arena with animated transition on prompt switch */}
        <ScrollReveal direction="up" delay={0.15}>
          <TypingArena
            key={`${testText}-${duration}`}
            initialText={testText}
            config={{ mode: 'timed', durationSeconds: duration }}
            showKeyboard={true}
            lessonTitle={`${duration}S HIGH VELOCITY TRIAL`}
          />
        </ScrollReveal>

        <BackToTop />
      </PageTransition>

      <Footer />
    </div>
  );
}
