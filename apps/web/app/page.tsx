'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Zap,
  Flame,
  Award,
  ArrowRight,
  Keyboard,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export default function LandingPage() {
  const stages = [
    { title: '1. Keyboard Fundamentals', desc: 'Home row anchors (ASDF JKL;)', icon: Sparkles, color: 'text-indigo-400' },
    { title: '2. Letter Mastery', desc: 'Top & bottom row reaches', icon: Zap, color: 'text-blue-400' },
    { title: '3. Word Building', desc: 'Digraphs & top 100 English words', icon: Flame, color: 'text-emerald-400' },
    { title: '4. Sentence Mastery', desc: 'Shift key, punctuation, rhythm', icon: Award, color: 'text-purple-400' },
    { title: '5. Speed Training', desc: '15s/30s/60s velocity sprints', icon: TrendingUp, color: 'text-amber-400' },
    { title: '6. Professional Typing', desc: 'Code syntax, braces & symbols', icon: ShieldCheck, color: 'text-pink-400' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-[#0B0F19]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-md shadow-indigo-500/25">
              <span className="font-mono text-xl font-black text-white">Q</span>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              TYPE<span className="text-indigo-400">QUEST</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs sm:text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-bold text-indigo-400 mb-6 animate-pulse">
          <Sparkles className="h-4 w-4" />
          <span>The Duolingo of Touch Typing</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-4xl mx-auto leading-tight">
          Type Faster. Learn Fluidly.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400">
            Conquer The Keys.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Master touch typing through 6 gamified progression stages, biometrically analyzed keystrokes, real-time typing simulations, and weekly competitive leagues.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-8 py-4 text-base shadow-xl shadow-indigo-600/30 transition-all hover:scale-105"
          >
            <span>Launch Typing Arena</span>
            <ArrowRight className="h-5 w-5" />
          </Link>

          <Link
            href="/test"
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold px-6 py-4 text-base transition-colors"
          >
            <Zap className="h-5 w-5 text-indigo-400" />
            <span>Take 60s Speed Test</span>
          </Link>
        </div>

        {/* 6 Stages Grid */}
        <div className="mt-20 text-left">
          <div className="text-center mb-10">
            <span className="text-xs font-black uppercase tracking-widest text-indigo-400">Structured Curriculum</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">Six Mastery Progression Stages</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stages.map((stg, i) => {
              const Icon = stg.icon;
              return (
                <div
                  key={i}
                  className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl hover:border-indigo-500/40 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800">
                      <Icon className={`h-5 w-5 ${stg.color}`} />
                    </div>
                    <h3 className="text-base font-bold text-white">{stg.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400">{stg.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500">
        TYPEQUEST — Production-Grade Gamified Typing Education Platform.
      </footer>
    </div>
  );
}
