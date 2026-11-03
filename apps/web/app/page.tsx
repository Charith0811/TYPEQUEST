'use client';

import React from 'react';
import Link from 'next/link';
import { TypeQuestLogo } from '@/components/Logo';
import { Footer } from '@/components/Footer';
import { TactileButton } from '@/components/cyber/TactileButton';

export default function LandingPage() {
  const stages = [
    {
      title: 'Sector 1: Home Row Haven',
      desc: 'Master anchor keys (ASDF JKL;) with muscle memory tactile feedback.',
      icon: 'home',
      color: 'text-primary',
    },
    {
      title: 'Sector 2: Upper Reaches',
      desc: 'Top row fluid mobility (QWERTYUIOP) and index-finger extension.',
      icon: 'arrow_upward',
      color: 'text-secondary',
    },
    {
      title: 'Sector 3: Lower Deck Precision',
      desc: 'Bottom row downward reaches (ZXCVBNM) and pinky stabilization.',
      icon: 'arrow_downward',
      color: 'text-tertiary',
    },
    {
      title: 'Sector 4: Numeric & Shift Matrix',
      desc: 'Capitals, shift alternation, and top-row number fluency.',
      icon: 'pin',
      color: 'text-primary',
    },
    {
      title: 'Sector 5: Syntax & Brackets',
      desc: 'Quantum punctuation, brackets, quotes, and developer symbols.',
      icon: 'code',
      color: 'text-secondary',
    },
    {
      title: 'Sector 6: Terminal Overdrive',
      desc: 'Triple-digit speed trials, code fluency, and competitive esports leagues.',
      icon: 'bolt',
      color: 'text-tertiary',
    },
  ];

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-white/5 bg-surface-container-lowest/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <TypeQuestLogo size="md" href="/" />

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl font-headline text-xs sm:text-sm font-bold uppercase tracking-wider text-on-surface-variant hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <TactileButton variant="primary" size="sm" href="/signup">
              Get Started
            </TactileButton>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 text-center flex-1">
        {/* Telemetry pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-surface-container-high px-4 py-1.5 font-metric text-xs font-bold text-primary mb-6 shadow-lg animate-pulse-subtle">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span>CYBER ARCADE TOUCH-TYPING REALM</span>
        </div>

        <h1 className="font-headline text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white max-w-4xl mx-auto leading-tight">
          Type Faster. Learn Fluidly.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary">
            Conquer The Keys.
          </span>
        </h1>

        <p className="font-body mt-6 text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
          Master touch typing through 6 gamified cybernetic sectors, real-time mechanical switch acoustics, biometric precision arcs, and weekly competitive leagues.
        </p>

        {/* Live Telemetry Floating Badges Preview */}
        <div className="flex flex-wrap items-center justify-center gap-3 my-8">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-white/10 font-metric text-xs font-bold text-tertiary">
            <span className="material-symbols-outlined text-sm">local_fire_department</span>
            <span>15 DAY STREAK PROTOCOL</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-white/10 font-metric text-xs font-bold text-primary">
            <span className="material-symbols-outlined text-sm">speed</span>
            <span>114 WPM PEAK VELOCITY</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-white/10 font-metric text-xs font-bold text-secondary">
            <span className="material-symbols-outlined text-sm">gps_fixed</span>
            <span>99.8% PRECISION ACCURACY</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <TactileButton
            variant="primary"
            size="lg"
            href="/dashboard"
            icon={<span className="material-symbols-outlined text-xl">play_arrow</span>}
            className="w-full sm:w-auto min-w-[240px]"
          >
            Launch Cyber Arena
          </TactileButton>

          <TactileButton
            variant="dark"
            size="lg"
            href="/test"
            badge="60S"
            icon={<span className="material-symbols-outlined text-xl text-primary">bolt</span>}
            className="w-full sm:w-auto min-w-[220px]"
          >
            Speed Trial
          </TactileButton>
        </div>

        {/* 6 Stages Grid */}
        <div className="mt-24 text-left">
          <div className="text-center mb-10">
            <span className="font-metric text-xs font-bold uppercase tracking-widest text-primary block">
              SYSTEM CURRICULUM
            </span>
            <h2 className="font-headline text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight mt-1">
              Six Mastery Progression Sectors
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {stages.map((stg, i) => (
              <div
                key={i}
                className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl hover:border-primary/40 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3.5 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-surface-container flex items-center justify-center border border-white/5 text-primary group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-2xl">
                      {stg.icon}
                    </span>
                  </div>
                  <h3 className="font-headline text-base font-bold text-white uppercase">
                    {stg.title}
                  </h3>
                </div>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                  {stg.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
