'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { DataService } from '@/lib/data-service';
import { LeaderboardEntry, LeagueTier } from '@typequest/shared';
import { Trophy, Award, Flame, ArrowUp, ArrowDown } from 'lucide-react';

const LEAGUES: LeagueTier[] = ['Bronze', 'Silver', 'Gold', 'Obsidian', 'Diamond'];

export default function LeaderboardPage() {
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
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-bold text-purple-400 border border-purple-500/30 mb-3">
            <Trophy className="h-3.5 w-3.5" />
            <span>Weekly Competitive Leagues</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">The Arena Leaderboard</h1>
          <p className="text-sm text-slate-400 mt-2">
            Compete with typists worldwide. The top 3 in each tier earn promotion to higher leagues every Sunday!
          </p>

          {/* League Tabs */}
          <div className="flex justify-center gap-2 mt-6 overflow-x-auto pb-2">
            {LEAGUES.map((league) => (
              <button
                key={league}
                onClick={() => setSelectedLeague(league)}
                className={`px-4 py-2 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all ${
                  selectedLeague === league
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 scale-105'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {league}
              </button>
            ))}
          </div>
        </div>

        {/* Podium Top 3 */}
        {top3.length >= 3 && (
          <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-2xl mx-auto items-end mb-12">
            {/* Rank 2 (Silver) */}
            <div className="flex flex-col items-center">
              <img
                src={top3[1].avatar_url || ''}
                alt={top3[1].display_name || ''}
                className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border-2 border-slate-400 object-cover shadow-lg mb-2"
              />
              <span className="text-xs sm:text-sm font-bold text-white text-center truncate max-w-[120px]">
                {top3[1].display_name}
              </span>
              <span className="text-xs text-indigo-400 font-mono font-bold">{top3[1].weekly_xp} XP</span>
              <div className="w-full h-24 sm:h-28 rounded-t-2xl bg-gradient-to-t from-slate-800 to-slate-700/60 border border-slate-700 flex items-center justify-center font-black text-2xl text-slate-300 mt-2 shadow-lg">
                2
              </div>
            </div>

            {/* Rank 1 (Gold) */}
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <Trophy className="h-6 w-6 text-amber-400 absolute -top-5 left-1/2 -translate-x-1/2 animate-bounce-subtle" />
                <img
                  src={top3[0].avatar_url || ''}
                  alt={top3[0].display_name || ''}
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-full border-4 border-amber-400 object-cover shadow-xl shadow-amber-500/20"
                />
              </div>
              <span className="text-xs sm:text-sm font-black text-amber-300 text-center truncate max-w-[140px]">
                {top3[0].display_name}
              </span>
              <span className="text-xs text-amber-400 font-mono font-black">{top3[0].weekly_xp} XP</span>
              <div className="w-full h-32 sm:h-36 rounded-t-2xl bg-gradient-to-t from-amber-600/30 to-amber-500/10 border border-amber-500/40 flex items-center justify-center font-black text-3xl text-amber-400 mt-2 shadow-xl">
                1
              </div>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="flex flex-col items-center">
              <img
                src={top3[2].avatar_url || ''}
                alt={top3[2].display_name || ''}
                className="h-14 w-14 sm:h-18 sm:w-18 rounded-full border-2 border-amber-700 object-cover shadow-lg mb-2"
              />
              <span className="text-xs sm:text-sm font-bold text-white text-center truncate max-w-[120px]">
                {top3[2].display_name}
              </span>
              <span className="text-xs text-indigo-400 font-mono font-bold">{top3[2].weekly_xp} XP</span>
              <div className="w-full h-18 sm:h-20 rounded-t-2xl bg-gradient-to-t from-amber-950/40 to-slate-800 border border-amber-800/40 flex items-center justify-center font-black text-xl text-amber-600 mt-2 shadow-lg">
                3
              </div>
            </div>
          </div>
        )}

        {/* Full Leaderboard Table */}
        <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl max-w-3xl mx-auto">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <span>Rank & Typist</span>
            <span>Weekly XP</span>
          </div>

          <div className="divide-y divide-slate-800/60">
            {entries.map((item) => {
              const isUser = item.user_id === 'demo-user-1234';
              const isPromotionZone = item.rank <= 3;

              return (
                <div
                  key={item.user_id}
                  className={`flex items-center justify-between py-3.5 px-3 rounded-2xl transition-colors ${
                    isUser
                      ? 'bg-indigo-600/15 border border-indigo-500/30'
                      : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center font-mono font-bold text-sm text-slate-400">
                      {item.rank}
                    </span>
                    <img
                      src={item.avatar_url || ''}
                      alt={item.username}
                      className="h-9 w-9 rounded-full object-cover border border-slate-700"
                    />
                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-1.5">
                        {item.display_name || item.username}
                        {isPromotionZone && (
                          <span className="text-[10px] text-emerald-400 flex items-center" title="Promotion Zone">
                            <ArrowUp className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">@{item.username}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-bold text-sm text-indigo-400">
                      {item.weekly_xp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
