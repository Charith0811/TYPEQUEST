'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BrandedLoading } from '@/components/BrandedLoading';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { TactileButton } from '@/components/cyber/TactileButton';
import { LevelCompletedModal } from '@/components/cyber/LevelCompletedModal';
import { LevelUpModal } from '@/components/cyber/LevelUpModal';
import { AchievementModal } from '@/components/cyber/AchievementModal';
import { StreakModal } from '@/components/cyber/StreakModal';
import { TypingResult } from '@typequest/typing-engine';
import { PageTransition } from '@/components/animation/PageTransition';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animation/ScrollReveal';
import { CountUp } from '@/components/animation/CountUp';
import { TactileTiltCard } from '@/components/animation/TactileTiltCard';
import { BackToTop } from '@/components/animation/BackToTop';
import { CyberVideoHero } from '@/components/animation/CyberVideoHero';

const sampleResult: TypingResult = {
  metrics: {
    grossWpm: 98,
    netWpm: 94,
    cpm: 470,
    accuracy: 99.4,
    totalKeystrokes: 422,
    correctKeystrokes: 420,
    incorrectKeystrokes: 2,
    uncorrectedErrors: 0,
    elapsedSeconds: 45,
    remainingSeconds: 0,
    consistency: 98,
    progressPercentage: 100,
  },
  mode: 'lesson',
  targetText: 'Cyber Arcade Telemetry Protocol',
  completedAt: new Date().toISOString(),
  passedRequirements: true,
  keystrokeTimeline: [],
  keyStats: {
    Q: { key: 'Q', attempts: 44, errors: 0, accuracy: 100, averageLatencyMs: 18 },
    Z: { key: 'Z', attempts: 28, errors: 0, accuracy: 100, averageLatencyMs: 22 },
    ';': { key: ';', attempts: 38, errors: 0, accuracy: 100, averageLatencyMs: 20 },
  },
};
import {
  Profile,
  TypingSessionRecord,
  LessonProgress,
  getLevelProgress,
  getLeagueTier,
  SEED_COURSES,
} from '@typequest/shared';

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile: authProfile, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recentSessions, setRecentSessions] = useState<TypingSessionRecord[]>([]);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgress>>({});
  const [stage1Lessons, setStage1Lessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStitchModal, setActiveStitchModal] = useState<'completed' | 'levelup' | 'achievement' | 'streak' | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      Promise.all([
        DataService.getProfile(),
        DataService.getRecentSessions(5),
        DataService.getLessonProgress(),
        DataService.getCurriculum(),
      ]).then(([p, s, lp, curriculum]) => {
        setProfile(p || authProfile);
        setRecentSessions(s);
        setLessonProgress(lp);

        const stage1 = curriculum.find((c) => c.stage_number === 1) || SEED_COURSES[0];
        const allLessons = stage1.units.flatMap((u) => u.lessons);
        setStage1Lessons(allLessons.slice(0, 4));

        setLoading(false);
      });
    }
  }, [user, authLoading, authProfile, router]);

  if (authLoading || loading || !profile) {
    return <BrandedLoading message="Synchronizing cyber telemetry..." />;
  }

  const levelInfo = getLevelProgress(profile.total_xp);
  const completedLessonsCount = Object.values(lessonProgress).filter((l) => l.completed).length;
  const bestWpm =
    recentSessions.length > 0
      ? recentSessions.reduce((max, s) => Math.max(max, Number(s.wpm)), 0)
      : 0;
  const avgAccuracy =
    recentSessions.length > 0
      ? Math.round(
          (recentSessions.reduce((sum, s) => sum + Number(s.accuracy), 0) /
            recentSessions.length) *
            10
        ) / 10
      : 0;

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      <Navbar />

      <PageTransition className="mx-auto max-w-7xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Stitch UI Prototype Switcher Bar */}
        <div className="mb-6 bg-[#121726] border border-primary/30 rounded-2xl p-3 sm:p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">palette</span>
            <div>
              <span className="font-metric text-[10px] font-bold text-primary uppercase tracking-widest block">
                GOOGLE STITCH UI ARCHETYPE
              </span>
              <h2 className="font-headline text-xs sm:text-sm font-bold text-white uppercase">
                Cyber Arcade Typist Screens
              </h2>
            </div>
          </div>

          {/* 5 Screen Switcher Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveStitchModal('completed')}
              className="px-3 py-1.5 rounded-xl bg-surface-container-high border border-white/10 hover:border-primary/50 text-white font-headline text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 hover:scale-105 active:translate-y-0.5"
            >
              <span className="material-symbols-outlined text-sm text-secondary">verified</span>
              Level Completed
            </button>

            <button
              onClick={() => setActiveStitchModal('levelup')}
              className="px-3 py-1.5 rounded-xl bg-surface-container-high border border-white/10 hover:border-primary/50 text-white font-headline text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 hover:scale-105 active:translate-y-0.5"
            >
              <span className="material-symbols-outlined text-sm text-primary">military_tech</span>
              Level Up
            </button>

            <Link
              href="/learn"
              className="px-3 py-1.5 rounded-xl bg-surface-container-high border border-white/10 hover:border-secondary/50 text-white font-headline text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 hover:scale-105 active:translate-y-0.5"
            >
              <span className="material-symbols-outlined text-sm text-secondary">lock_open</span>
              Next Unlocked
            </Link>

            <button
              onClick={() => setActiveStitchModal('achievement')}
              className="px-3 py-1.5 rounded-xl bg-surface-container-high border border-white/10 hover:border-tertiary/50 text-white font-headline text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 hover:scale-105 active:translate-y-0.5"
            >
              <span className="material-symbols-outlined text-sm text-tertiary">stars</span>
              Achievement
            </button>

            <button
              onClick={() => setActiveStitchModal('streak')}
              className="px-3 py-1.5 rounded-xl bg-surface-container-high border border-white/10 hover:border-tertiary/50 text-white font-headline text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 hover:scale-105 active:translate-y-0.5"
            >
              <span className="material-symbols-outlined text-sm text-amber-400">local_fire_department</span>
              Daily Streak
            </button>
          </div>
        </div>

        {/* Welcome Cyber Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-surface-container-low via-surface-container to-primary/10 p-6 sm:p-8 mb-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-primary border border-white/10 mb-3">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                <span>LEVEL {levelInfo.currentLevel} • {getLeagueTier(profile.total_xp).toUpperCase()} LEAGUE</span>
              </div>
              <h1 className="font-headline text-3xl sm:text-5xl font-black text-white tracking-tight uppercase">
                Welcome, {profile.display_name || profile.username}!
              </h1>
              <p className="mt-2 text-on-surface-variant max-w-xl text-sm sm:text-base font-body">
                Neural telemetry online. Continue your quest pathway or ignite a high-velocity speed trial to advance your rank.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TactileButton
                variant="primary"
                size="lg"
                href="/learn"
                icon={<span className="material-symbols-outlined text-xl">map</span>}
              >
                Continue Curriculum
              </TactileButton>

              <TactileButton
                variant="dark"
                size="lg"
                href="/test"
                badge="60S"
                icon={<span className="material-symbols-outlined text-xl text-primary">bolt</span>}
              >
                Speed Trial
              </TactileButton>
            </div>
          </div>
        </div>

        {/* Core Telemetry Grid (4 Bento Cards) with Animated CountUp and 3D Tilt */}
        <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Active Streak */}
          <StaggerItem>
            <TactileTiltCard className="rounded-2xl border border-white/5 bg-surface-container-low p-5 shadow-xl flex items-center gap-4 group hover:border-tertiary/30 transition-colors">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-tertiary/15 border border-tertiary/30 text-tertiary shrink-0">
                <span className="material-symbols-outlined text-3xl">local_fire_department</span>
              </div>
              <div>
                <div className="font-metric text-2xl sm:text-3xl font-black text-white">
                  <CountUp value={profile.current_streak} /> <span className="text-sm font-bold text-tertiary">DAYS</span>
                </div>
                <div className="font-metric text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Cadence Streak
                </div>
              </div>
            </TactileTiltCard>
          </StaggerItem>

          {/* Total XP & Level */}
          <StaggerItem>
            <TactileTiltCard className="rounded-2xl border border-white/5 bg-surface-container-low p-5 shadow-xl flex items-center gap-4 group hover:border-primary/30 transition-colors">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 text-primary shrink-0">
                <span className="material-symbols-outlined text-3xl">workspace_premium</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between">
                  <span className="font-metric text-2xl sm:text-3xl font-black text-white">
                    <CountUp value={profile.total_xp} />
                  </span>
                  <span className="font-metric text-xs font-bold text-primary">
                    LVL {levelInfo.currentLevel}
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-primary-container h-full rounded-full transition-all duration-700"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>
            </TactileTiltCard>
          </StaggerItem>

          {/* Top Velocity */}
          <StaggerItem>
            <TactileTiltCard className="rounded-2xl border border-white/5 bg-surface-container-low p-5 shadow-xl flex items-center gap-4 group hover:border-primary/30 transition-colors">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 text-primary shrink-0">
                <span className="material-symbols-outlined text-3xl">speed</span>
              </div>
              <div>
                <div className="font-metric text-2xl sm:text-3xl font-black text-white">
                  <CountUp value={bestWpm} decimals={1} /> <span className="text-sm font-bold text-primary">WPM</span>
                </div>
                <div className="font-metric text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Peak Velocity
                </div>
              </div>
            </TactileTiltCard>
          </StaggerItem>

          {/* Average Accuracy */}
          <StaggerItem>
            <TactileTiltCard className="rounded-2xl border border-white/5 bg-surface-container-low p-5 shadow-xl flex items-center gap-4 group hover:border-secondary/30 transition-colors">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-secondary/15 border border-secondary/30 text-secondary shrink-0">
                <span className="material-symbols-outlined text-3xl">gps_fixed</span>
              </div>
              <div>
                <div className="font-metric text-2xl sm:text-3xl font-black text-secondary">
                  {avgAccuracy > 0 ? <CountUp value={avgAccuracy} decimals={1} suffix="%" /> : '--'}
                </div>
                <div className="font-metric text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Average Precision
                </div>
              </div>
            </TactileTiltCard>
          </StaggerItem>
        </StaggerContainer>

        {/* Two Column Layout: Daily Quests & Curriculum Journey */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Daily Quests Column */}
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <h2 className="font-headline text-lg font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-xl">event_available</span>
                  Daily Protocols
                </h2>
                <span className="font-metric text-[11px] text-on-surface-variant uppercase font-bold">
                  Resets 24H
                </span>
              </div>

              <div className="space-y-4">
                {/* Quest 1 */}
                <div className="rounded-2xl border border-white/5 bg-surface-container p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-headline text-sm font-bold text-white">Neural Calibration</h3>
                      <p className="font-body text-xs text-on-surface-variant mt-0.5">Complete 3 typing sessions</p>
                    </div>
                    <span className="font-metric text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                      +30 XP
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-highest h-2 rounded-full mt-3 overflow-hidden">
                    <div
                      className="bg-primary-container h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((recentSessions.length / 3) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between font-metric text-[11px] text-on-surface-variant mt-1.5 font-bold">
                    <span>{recentSessions.length} / 3 SESSIONS</span>
                    <span>{Math.min(100, Math.round((recentSessions.length / 3) * 100))}%</span>
                  </div>
                </div>

                {/* Quest 2 */}
                <div className="rounded-2xl border border-white/5 bg-surface-container p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-headline text-sm font-bold text-white">Laser Precision 95%+</h3>
                      <p className="font-body text-xs text-on-surface-variant mt-0.5">Finish a test without rush errors</p>
                    </div>
                    <span className="font-metric text-xs font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full border border-secondary/20">
                      +40 XP
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-highest h-2 rounded-full mt-3 overflow-hidden">
                    <div
                      className="bg-secondary h-full rounded-full transition-all"
                      style={{
                        width: avgAccuracy >= 95 ? '100%' : `${Math.min(100, avgAccuracy)}%`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between font-metric text-[11px] text-on-surface-variant mt-1.5 font-bold">
                    {avgAccuracy >= 95 ? (
                      <>
                        <span className="text-secondary flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">check_circle</span> PROTOCOL COMPLETED
                        </span>
                        <span className="text-secondary">CLAIMED</span>
                      </>
                    ) : (
                      <>
                        <span>{avgAccuracy > 0 ? `${avgAccuracy}%` : '0%'}</span>
                        <span>IN PROGRESS</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5">
              <TactileButton variant="ghost" fullWidth href="/practice" size="sm">
                View All Quests
              </TactileButton>
            </div>
          </div>

          {/* Curriculum Snapshot & Sessions (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stage 1 Progress Card */}
            <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <div>
                  <h2 className="font-headline text-lg font-bold text-white">Sector 1: Home Row Haven</h2>
                  <p className="font-body text-xs text-on-surface-variant">Core anchor keys (ASDF JKL;)</p>
                </div>
                <Link
                  href="/learn"
                  className="font-metric text-xs font-bold text-primary hover:text-primary-container uppercase flex items-center gap-1"
                >
                  Full Map <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>

              {/* Lesson Pathway Snapshot */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {stage1Lessons.map((lesson, idx) => {
                  const prog = lessonProgress[lesson.id];
                  const isCompleted = prog?.completed;
                  const isCurrent = !isCompleted && (idx === 0 || lessonProgress[stage1Lessons[idx - 1]?.id]?.completed);

                  return (
                    <Link
                      key={lesson.id}
                      href={`/learn?lesson=${lesson.id}`}
                      className={`rounded-2xl p-4 border transition-all flex flex-col items-center text-center group ${
                        isCompleted
                          ? 'border-secondary/30 bg-surface-container hover:border-secondary shadow-[0_4px_0_#047857]'
                          : isCurrent
                          ? 'border-primary bg-primary/10 shadow-[0_4px_0_#2F2EBE] animate-pulse-subtle'
                          : 'border-white/5 bg-surface-container-lowest opacity-60'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-metric font-bold text-base mb-2 ${
                          isCompleted
                            ? 'bg-secondary text-slate-950'
                            : isCurrent
                            ? 'bg-primary-container text-white'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {isCompleted ? (
                          <span className="material-symbols-outlined text-xl">check</span>
                        ) : isCurrent ? (
                          <span className="material-symbols-outlined text-xl">play_arrow</span>
                        ) : (
                          <span className="material-symbols-outlined text-xl">lock</span>
                        )}
                      </div>
                      <span className="font-headline text-xs font-bold text-white line-clamp-1">
                        {lesson.title}
                      </span>
                      <span className="font-metric text-[10px] text-on-surface-variant mt-1 uppercase font-bold">
                        {isCompleted
                          ? `${prog?.best_wpm || 0} WPM`
                          : Array.isArray(lesson.target_keys)
                          ? lesson.target_keys.join(' ')
                          : `${lesson.min_wpm || 20} WPM TARGET`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Recent Telemetry Sessions */}
            <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <h2 className="font-headline text-lg font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-xl">history</span>
                  Recent Flight Logs
                </h2>
                <span className="font-metric text-[11px] text-on-surface-variant uppercase font-bold">
                  {recentSessions.length} SESSIONS RECORDED
                </span>
              </div>

              {recentSessions.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="font-body text-sm text-on-surface-variant">No typing logs recorded yet.</p>
                  <div className="mt-3">
                    <TactileButton variant="primary" size="sm" href="/test">
                      Take First Speed Trial
                    </TactileButton>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {recentSessions.map((session) => (
                    <div
                      key={session.id}
                      className="py-3 flex items-center justify-between hover:bg-surface-container/50 px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center text-primary border border-white/5">
                          <span className="material-symbols-outlined text-lg">
                            {session.mode === 'lesson' ? 'school' : 'speed'}
                          </span>
                        </div>
                        <div>
                          <span className="font-headline text-xs sm:text-sm font-bold text-white uppercase block">
                            {session.mode} SESSION
                          </span>
                          <span className="font-metric text-[10px] text-on-surface-variant">
                            {new Date(session.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="font-metric text-sm sm:text-base font-extrabold text-primary">
                            {session.wpm} <span className="text-[10px]">WPM</span>
                          </span>
                          <span className="font-metric text-[10px] text-secondary block font-bold">
                            {session.accuracy}% ACC
                          </span>
                        </div>
                        <span className="font-metric text-xs font-bold text-tertiary bg-tertiary/10 px-2 py-1 rounded-lg border border-tertiary/20">
                          +{Math.max(10, Math.floor(session.wpm / 2))} XP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stitch UI Celebration Overlays */}
        {activeStitchModal === 'completed' && (
          <LevelCompletedModal
            result={sampleResult}
            xpAwarded={475}
            onRetry={() => setActiveStitchModal(null)}
            nextLessonHref="/learn"
            lessonTitle="NEON MATRIX PROTOCOL"
            levelNumber={24}
          />
        )}

        {activeStitchModal === 'levelup' && (
          <LevelUpModal
            level={19}
            levelTitle="CYBER VELOCITY WIZARD"
            onClose={() => setActiveStitchModal(null)}
          />
        )}

        {activeStitchModal === 'achievement' && (
          <AchievementModal
            title="SPEED OF LIGHT"
            description="Sustained triple-digit typing velocity for over 60 seconds with 100% precision. The neural core has recognized your mastery over the tactile plane."
            tier="LEGENDARY ACHIEVEMENT • TIER IV"
            xpReward={500}
            gemsReward={150}
            titleUnlocked="Hypersonic Typist"
            onClose={() => setActiveStitchModal(null)}
          />
        )}

        {activeStitchModal === 'streak' && (
          <StreakModal
            streakDays={profile?.current_streak ? Math.max(15, profile.current_streak) : 15}
            streakFreezeActive={true}
            onClose={() => setActiveStitchModal(null)}
          />
        )}
        <BackToTop />
      </PageTransition>

      <Footer />
    </div>
  );
}
