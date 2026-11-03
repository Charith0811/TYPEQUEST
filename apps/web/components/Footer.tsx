'use client';

import React from 'react';
import Link from 'next/link';
import { TypeQuestLogo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-surface-container-lowest/90 py-10 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Tagline */}
          <div className="flex flex-col items-center md:items-start">
            <TypeQuestLogo size="md" href="/" />
            <p className="mt-2 font-body text-xs text-on-surface-variant text-center md:text-left">
              Gamified cybernetic touch-typing curriculum engineered for velocity, rhythm, and mastery.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-6 font-headline text-xs font-bold uppercase tracking-wider text-on-surface-variant">
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link href="/learn" className="hover:text-white transition-colors">
              Curriculum
            </Link>
            <Link href="/test" className="hover:text-white transition-colors">
              Speed Trial
            </Link>
            <Link href="/practice" className="hover:text-white transition-colors">
              Practice
            </Link>
            <Link href="/leaderboard" className="hover:text-white transition-colors">
              Leagues
            </Link>
            <Link href="/achievements" className="hover:text-white transition-colors">
              Badges
            </Link>
            <Link href="/analytics" className="hover:text-white transition-colors">
              Telemetry
            </Link>
          </div>

          {/* Copyright */}
          <div className="text-center md:text-right font-metric text-[11px] text-on-surface-variant">
            <p>© {new Date().getFullYear()} TYPEQUEST CYBER ACADEMY</p>
            <p className="mt-0.5 text-[10px] text-outline-cyber">
              NEURAL VELOCITY CALIBRATION MATRIX
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
