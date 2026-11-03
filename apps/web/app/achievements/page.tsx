'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { AchievementModal } from '@/components/cyber/AchievementModal';
import { PageTransition } from '@/components/animation/PageTransition';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animation/ScrollReveal';
import { CountUp } from '@/components/animation/CountUp';
import { TactileTiltCard } from '@/components/animation/TactileTiltCard';
import { BackToTop } from '@/components/animation/BackToTop';
import { Achievement } from '@typequest/shared';

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<
    { achievement: Achievement; unlocked: boolean; unlockedAt?: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [previewAchievement, setPreviewAchievement] = useState<Achievement | null>(null);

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
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <PageTransition className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Header Banner */}
        <ScrollReveal direction="down" className="rounded-3xl border border-white/10 bg-gradient-to-r from-surface-container-low via-surface-container to-primary/10 p-6 sm:p-8 mb-10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-tertiary border border-white/10 mb-2">
              <span className="material-symbols-outlined text-sm">stars</span>
              <span>CYBER MILESTONES & PROTOCOLS</span>
            </div>
            <h1 className="font-headline text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
              Achievements Showcase
            </h1>
            <p className="font-body text-sm text-on-surface-variant mt-1 max-w-lg">
              Unlock legendary badges and bonus XP rewards by hitting velocity thresholds, daily cadence streaks, and flawless precision.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="rounded-2xl border border-white/10 bg-surface-container-low p-4 text-center min-w-[120px]">
              <div className="font-metric text-2xl font-black text-white">
                <CountUp value={unlockedCount} /> / {achievements.length}
              </div>
              <div className="font-metric text-[11px] font-bold text-on-surface-variant uppercase mt-0.5">
                Unlocked
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-surface-container-low p-4 text-center min-w-[120px]">
              <div className="font-metric text-2xl font-black text-tertiary">
                +<CountUp value={totalXpRewards} />
              </div>
              <div className="font-metric text-[11px] font-bold text-tertiary uppercase mt-0.5">
                XP Secured
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Badges Grid with Staggered Entrance and 3D Tilt */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map(({ achievement, unlocked }) => {
            const iconMap: Record<string, string> = {
              Sparkles: 'auto_awesome',
              Flame: 'local_fire_department',
              Zap: 'bolt',
              Award: 'military_tech',
              Rocket: 'rocket_launch',
              Target: 'gps_fixed',
              BookOpen: 'menu_book',
              ShieldCheck: 'verified_user',
            };
            const iconSymbol = iconMap[achievement.icon] || 'workspace_premium';

            return (
              <StaggerItem key={achievement.id}>
                <TactileTiltCard
                  className={`relative flex flex-col items-center text-center p-6 rounded-3xl border transition-all duration-300 h-full justify-between ${
                    unlocked
                      ? 'border-primary/30 bg-surface-container-low shadow-xl hover:border-primary cursor-pointer'
                      : 'border-white/5 bg-surface-container-lowest opacity-60'
                  }`}
                >
                  <div
                    onClick={() => unlocked && setPreviewAchievement(achievement)}
                    className="w-full flex flex-col items-center"
                  >
                    {/* Badge Icon */}
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-2xl mb-4 transition-transform ${
                        unlocked
                          ? 'bg-gradient-to-tr from-primary-container to-secondary text-slate-950 shadow-lg shadow-primary/30'
                          : 'bg-surface-container text-slate-600 border border-white/5'
                      }`}
                    >
                      <span className="material-symbols-outlined text-3xl font-bold">
                        {iconSymbol}
                      </span>
                    </div>

                    <h3 className="font-headline text-base font-bold text-white mb-1 uppercase">
                      {achievement.title}
                    </h3>
                    <p className="font-body text-xs text-on-surface-variant mb-4 flex-1">
                      {achievement.description}
                    </p>
                  </div>

                  {/* Reward & Status */}
                  <div className="w-full pt-3 border-t border-white/5 flex items-center justify-between font-metric">
                    <span className="text-xs font-bold text-primary">+{achievement.xp_reward} XP</span>
                    {unlocked ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-secondary">
                        <span className="material-symbols-outlined text-sm">check_circle</span> Unlocked
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-outline-cyber">
                        <span className="material-symbols-outlined text-sm">lock</span> Locked
                      </span>
                    )}
                  </div>
                </TactileTiltCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        <BackToTop />
      </PageTransition>

      {/* Interactive Achievement Modal Preview */}
      <AnimatePresence>
        {previewAchievement && (
          <AchievementModal
            title={previewAchievement.title}
            description={previewAchievement.description}
            tier="LEGENDARY ACHIEVEMENT • TIER IV"
            xpReward={previewAchievement.xp_reward}
            gemsReward={Math.floor(previewAchievement.xp_reward / 5)}
            onClose={() => setPreviewAchievement(null)}
          />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
