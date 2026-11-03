'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { Achievement } from '@typequest/shared';
import {
  Award,
  Sparkles,
  Flame,
  Zap,
  Rocket,
  Target,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  Sparkles,
  Flame,
  Zap,
  Award,
  Rocket,
  Target,
  BookOpen,
  ShieldCheck,
};

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<{ achievement: Achievement; unlocked: boolean; unlockedAt?: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.getAchievements().then((data) => {
      setAchievements(data);
      setLoading(false);
    });
  }, []);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalXpRewards = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.achievement.xp_reward, 0);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header Banner */}
        <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 p-6 sm:p-8 mb-10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/30 mb-2">
              <Award className="h-3.5 w-3.5" />
              <span>Milestones & Badges</span>
            </div>
            <h1 className="text-3xl font-black text-white">Achievements Showcase</h1>
            <p className="text-sm text-slate-400 mt-1 max-w-lg">
              Unlock special badges and bonus XP rewards by hitting speed milestones, consistent daily streaks, and flawless accuracy.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="rounded-2xl border border-slate-800 bg-[#151E2E] p-4 text-center min-w-[120px]">
              <div className="text-2xl font-black text-white">{unlockedCount} / {achievements.length}</div>
              <div className="text-[11px] font-bold text-slate-400 uppercase mt-0.5">Unlocked</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#151E2E] p-4 text-center min-w-[120px]">
              <div className="text-2xl font-black text-purple-400">+{totalXpRewards}</div>
              <div className="text-[11px] font-bold text-slate-400 uppercase mt-0.5">XP Earned</div>
            </div>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map(({ achievement, unlocked }) => {
            const Icon = ICON_MAP[achievement.icon] || Award;

            return (
              <div
                key={achievement.id}
                className={`relative flex flex-col items-center text-center p-6 rounded-3xl border transition-all duration-300 ${
                  unlocked
                    ? 'border-indigo-500/30 bg-[#151E2E] shadow-xl hover:border-indigo-500/60 hover:scale-[1.02]'
                    : 'border-slate-800/80 bg-slate-900/30 opacity-60'
                }`}
              >
                {/* Badge Icon */}
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl mb-4 transition-transform ${
                    unlocked
                      ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}
                >
                  <Icon className="h-8 w-8" />
                </div>

                <h3 className="text-base font-bold text-white mb-1">{achievement.title}</h3>
                <p className="text-xs text-slate-400 mb-4 flex-1">{achievement.description}</p>

                {/* Reward & Status */}
                <div className="w-full pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400">+{achievement.xp_reward} XP</span>
                  {unlocked ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Unlocked
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                      <Lock className="h-3.5 w-3.5" /> Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
