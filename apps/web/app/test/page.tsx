'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TypingArena } from '@/components/TypingArena';
import { Zap, Clock, BookOpen, Code, RefreshCw } from 'lucide-react';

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
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header & Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/30 mb-2">
              <Zap className="h-3.5 w-3.5" />
              <span>Official Benchmark Mode</span>
            </div>
            <h1 className="text-3xl font-black text-white">Timed Typing Test</h1>
            <p className="text-sm text-slate-400">Test your velocity and accuracy under tournament timer conditions.</p>
          </div>

          {/* Time & Category Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Duration Buttons */}
            <div className="flex rounded-2xl bg-slate-900 border border-slate-800 p-1">
              {[15, 30, 60, 120].map((t) => (
                <button
                  key={t}
                  onClick={() => handleDurationChange(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    duration === t
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}s
                </button>
              ))}
            </div>

            {/* Category Buttons */}
            <div className="flex rounded-2xl bg-slate-900 border border-slate-800 p-1">
              <button
                onClick={() => handleCategoryChange('general')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  category === 'general' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" /> Prose
              </button>
              <button
                onClick={() => handleCategoryChange('code')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  category === 'code' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Code className="h-3.5 w-3.5" /> Code
              </button>
            </div>

            {/* Shuffle Text */}
            <button
              onClick={() => shufflePrompt(category)}
              className="p-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              title="New random sentence"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Typing Arena */}
        <TypingArena
          key={`${duration}-${testText}`}
          initialText={testText}
          config={{
            mode: 'timed',
            durationSeconds: duration,
          }}
          showKeyboard={true}
        />
      </main>
      <Footer />
    </div>
  );
}
