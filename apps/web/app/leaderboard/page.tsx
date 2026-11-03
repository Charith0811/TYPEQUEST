'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { PageTransition } from '@/components/animation/PageTransition';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animation/ScrollReveal';
import { CountUp } from '@/components/animation/CountUp';
import { TactileTiltCard } from '@/components/animation/TactileTiltCard';
import { BackToTop } from '@/components/animation/BackToTop';
import { LeaderboardEntry, LeagueTier } from '@typequest/shared';

const LEAGUES: LeagueTier[] = ['Bronze', 'Silver', 'Gold', 'Obsidian', 'Diamond'];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [selectedLeague, setSelectedLeague] = useState<LeagueTier>('Diamond');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.getLeaderboard(selectedLeague).then((data) => {
      setEntries(data);
      setLoading(false);
    });
  }, [selectedLeague]);

  const top3 = entries.slice(0, 3);
  const remaining = entries.slice(3);

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <PageTransition className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Header */}
        <ScrollReveal direction="down" className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-tertiary border border-white/10 mb-3">
            <span className="material-symbols-outlined text-sm">emoji_events</span>
            <span>WEEKLY CYBER LEAGUES</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
            Arena Leaderboard
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-2">
            Compete with registered typists worldwide. Top qualifiers earn promotion to elite sectors every Sunday!
          </p>

          {/* League Tabs */}
          <div className="flex justify-center gap-2 mt-6 overflow-x-auto pb-2 scrollbar-none">
            {LEAGUES.map((league) => (
              <button
                key={league}
                onClick={() => setSelectedLeague(league)}
                className={`px-4 py-2 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all duration-100 cursor-pointer ${
                  selectedLeague === league
                    ? 'btn-tactile-primary text-white shadow-tactile-primary'
                    : 'bg-surface-container border border-white/5 text-on-surface-variant hover:text-white'
                }`}
              >
                {league}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Podium Top 3 with 3D Tilt Cards */}
        {top3.length >= 3 && (
          <ScrollReveal direction="up" delay={0.1} className="grid grid-cols-3 gap-3 sm:gap-6 max-w-2xl mx-auto items-end mb-12">
            {/* Rank 2 (Silver) */}
            <div className="flex flex-col items-center">
              <TactileTiltCard className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-surface-container border-2 border-slate-300 flex items-center justify-center font-headline text-xl font-black text-slate-300 shadow-lg mb-2">
                2
              </TactileTiltCard>
              <span className="font-headline text-xs sm:text-sm font-bold text-white text-center truncate max-w-[120px]">
                {top3[1].display_name}
              </span>
              <span className="font-metric text-xs text-primary font-bold">
                <CountUp value={top3[1].weekly_xp} /> XP
              </span>
              <div className="w-full h-24 sm:h-28 rounded-t-2xl bg-surface-container border border-white/10 flex items-center justify-center font-metric font-black text-2xl text-slate-300 mt-2 shadow-lg">
                #2
              </div>
            </div>

            {/* Rank 1 (Gold) */}
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <span className="material-symbols-outlined text-2xl text-tertiary absolute -top-6 left-1/2 -translate-x-1/2 animate-bounce">
                  workspace_premium
                </span>
                <TactileTiltCard className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-tr from-tertiary-container to-tertiary border-2 border-tertiary flex items-center justify-center font-headline text-2xl font-black text-slate-950 shadow-xl shadow-tertiary/20">
                  1
                </TactileTiltCard>
              </div>
              <span className="font-headline text-xs sm:text-sm font-black text-tertiary text-center truncate max-w-[140px]">
                {top3[0].display_name}
              </span>
              <span className="font-metric text-xs text-tertiary font-black">
                <CountUp value={top3[0].weekly_xp} /> XP
              </span>
              <div className="w-full h-32 sm:h-36 rounded-t-2xl bg-gradient-to-t from-tertiary/20 to-surface-container border border-tertiary/30 flex items-center justify-center font-metric font-black text-3xl text-tertiary mt-2 shadow-xl">
                #1
              </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="flex flex-col items-center">
              <TactileTiltCard className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-surface-container border-2 border-amber-700 flex items-center justify-center font-headline text-xl font-black text-amber-500 shadow-lg mb-2">
                3
              </TactileTiltCard>
              <span className="font-headline text-xs sm:text-sm font-bold text-white text-center truncate max-w-[120px]">
                {top3[2].display_name}
              </span>
              <span className="font-metric text-xs text-primary font-bold">
                <CountUp value={top3[2].weekly_xp} /> XP
              </span>
              <div className="w-full h-20 sm:h-24 rounded-t-2xl bg-surface-container border border-white/10 flex items-center justify-center font-metric font-black text-2xl text-amber-600 mt-2 shadow-lg">
                #3
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Full Roster List */}
        <ScrollReveal direction="up" delay={0.2} className="rounded-3xl border border-white/10 bg-surface-container-low shadow-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between font-metric text-xs font-bold text-on-surface-variant uppercase">
            <span>QUALIFIED OPERATORS</span>
            <span>TELEMETRY (WEEKLY XP)</span>
          </div>

          <div className="divide-y divide-white/5">
            {entries.map((entry, index) => {
              const isCurrentUser = user && entry.user_id === user.id;

              return (
                <div
                  key={entry.user_id || index}
                  className={`px-6 py-3.5 flex items-center justify-between transition-colors ${
                    isCurrentUser ? 'bg-primary/10 border-l-4 border-primary' : 'hover:bg-surface-container/40'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="font-metric text-sm font-bold w-6 text-on-surface-variant">
                      #{index + 1}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center text-primary border border-white/5 font-metric font-bold text-sm">
                      {(entry.display_name || entry.username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-headline text-sm font-bold text-white block">
                        {entry.display_name}
                      </span>
                      <span className="font-metric text-[10px] text-on-surface-variant">
                        @{entry.username}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-metric text-sm font-extrabold text-primary">
                      <CountUp value={entry.weekly_xp} /> <span className="text-[10px]">XP</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>

        <BackToTop />
      </PageTransition>

      <Footer />
    </div>
  );
}
