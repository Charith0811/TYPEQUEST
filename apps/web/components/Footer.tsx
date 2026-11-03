'use client';

import React from 'react';
import Link from 'next/link';
import { TypeQuestLogo } from './Logo';
import { Sparkles, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#0B0F19]/90 py-10 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Tagline */}
          <div className="flex flex-col items-center md:items-start">
            <TypeQuestLogo size="md" href="/" />
            <p className="mt-2 text-xs text-slate-400 text-center md:text-left">
              The gamified touch-typing platform built for speed, rhythm, and mastery.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-6 text-xs font-semibold text-slate-400">
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Dashboard
            </Link>
            <Link href="/learn" className="hover:text-white transition-colors">
              Curriculum
            </Link>
            <Link href="/test" className="hover:text-white transition-colors">
              Speed Test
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
          </div>

          {/* Copyright */}
          <div className="text-center md:text-right text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} TYPEQUEST. All rights reserved.</p>
            <p className="mt-0.5 flex items-center justify-center md:justify-end gap-1 text-slate-500">
              Crafted with precision for typists worldwide.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
