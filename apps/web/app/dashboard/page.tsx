'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import {
  Profile,
  TypingSessionRecord,
  LessonProgress,
  getLevelProgress,
  getLeagueTier,
  SEED_COURSES,
} from '@typequest/shared';
import {
  Flame,
  Zap,
  Target,
  Trophy,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Lock,
  Play,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile: authProfile, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recentSessions, setRecentSessions] = useState<TypingSessionRecord[]>([]);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgress>>({});
  const [stage1Lessons, setStage1Lessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

        // Find stage 1 lessons for dynamic snapshot
        const stage1 = curriculum.find((c) => c.stage_number === 1) || SEED_COURSES[0];
        const allLessons = stage1.units.flatMap((u) => u.lessons);
        setStage1Lessons(allLessons.slice(0, 4));

        setLoading(false);
      });
    }
  }, [user, authLoading, authProfile, router]);

  if (authLoading || loading || !profile) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-white">
        <Navbar />
        <div className="flex h-96 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        </div>
      </div>
    );
  }

  const levelInfo = getLevelProgress(profile.total_xp);
  const completedLessonsCount = Object.values(lessonProgress).filter((l) => l.completed).length;
  const bestWpm = recentSessions.length > 0
    ? recentSessions.reduce((max, s) => Math.max(max, Number(s.wpm)), 0)
    : 0;
  const avgAccuracy = recentSessions.length > 0
    ? Math.round(recentSessions.reduce((sum, s) => sum + Number(s.accuracy), 0) / recentSessions.length * 10) / 10
    : 0;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-purple-950/40 p-6 sm:p-8 mb-8 shadow-2xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/30 mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Level {levelInfo.currentLevel} • {getLeagueTier(profile.total_xp)} League</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Welcome, {profile.display_name || profile.username}!
              </h1>
              <p className="mt-2 text-slate-400 max-w-xl text-sm sm:text-base">
                Your typing rhythm is ready. Continue where you left off or take a quick speed burst to keep your streak blazing!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/learn"
                className="flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Continue Curriculum</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/test"
                className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold px-4 py-3 transition-colors"
              >
                <Zap className="h-4 w-4 text-indigo-400" />
                <span>60s Speed Test</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Core Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Daily Streak */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Flame className="h-7 w-7 animate-pulse" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white">{profile.current_streak} Days</div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Streak</div>
            </div>
          </div>

          {/* Total XP & Level */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <Trophy className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black text-white">{profile.total_xp}</span>
                <span className="text-xs font-bold text-purple-400">Lvl {levelInfo.currentLevel}</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full" style={{ width: `${levelInfo.progressPercent}%` }} />
              </div>
            </div>
          </div>

          {/* Best WPM */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Zap className="h-7 w-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white">{bestWpm} WPM</div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Velocity</div>
            </div>
          </div>

          {/* Accuracy */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Target className="h-7 w-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                {avgAccuracy > 0 ? `${avgAccuracy}%` : '--'}
              </div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Accuracy</div>
            </div>
          </div>
        </div>

        {/* Two Column Section: Daily Challenges & Curriculum Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Daily Quests (1 col) */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-indigo-400" />
                Daily Quests
              </h2>
              <span className="text-xs text-slate-400">Resets in 12h</span>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">Practice 5 Minutes</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Complete lessons or speed tests</p>
                  </div>
                  <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">+30 XP</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.round((recentSessions.length / 3) * 100))}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>{recentSessions.length} / 3 sessions</span>
                  <span>{Math.min(100, Math.round((recentSessions.length / 3) * 100))}%</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">Laser Precision 95%+</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Finish a test without rushed errors</p>
                  </div>
                  <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">+30 XP</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{ width: avgAccuracy >= 95 ? '100%' : `${Math.min(100, avgAccuracy)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  {avgAccuracy >= 95 ? (
                    <>
                      <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Completed</span>
                      <span className="text-emerald-400 font-bold">Claimed</span>
                    </>
                  ) : (
                    <>
                      <span>{avgAccuracy > 0 ? `${avgAccuracy}%` : '0%'}</span>
                      <span>In Progress</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Curriculum Progress & Recent Sessions (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dynamic Curriculum Snapshot */}
            <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Stage 1: Keyboard Fundamentals</h2>
                  <p className="text-xs text-slate-400">Home Row Anchor Keys (ASDF JKL;)</p>
                </div>
                <Link href="/learn" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  Open Learning Path <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {stage1Lessons.map((lesson, idx) => {
                  const isCompleted = !!lessonProgress[lesson.id]?.completed;
                  const prevLesson = idx > 0 ? stage1Lessons[idx - 1] : null;
                  const isUnlocked = idx === 0 || (prevLesson && !!lessonProgress[prevLesson.id]?.completed);
                  const isUpNext = isUnlocked && !isCompleted;

                  if (isCompleted) {
                    const prog = lessonProgress[lesson.id];
                    return (
                      <Link
                        key={lesson.id}
                        href={`/learn/${lesson.id}`}
                        className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 flex flex-col items-center text-center hover:scale-[1.02] transition-transform"
                      >
                        <CheckCircle2 className="h-6 w-6 text-emerald-400 mb-1" />
                        <span className="text-xs font-bold text-white truncate max-w-full">{lesson.title}</span>
                        <span className="text-[10px] text-emerald-300">
                          {Math.round(Number(prog?.best_accuracy || 0))}% Acc • {Math.round(Number(prog?.best_wpm || 0))} WPM
                        </span>
                      </Link>
                    );
                  }

                  if (isUpNext) {
                    return (
                      <Link
                        key={lesson.id}
                        href={`/learn/${lesson.id}`}
                        className="rounded-2xl border border-indigo-500/40 bg-indigo-500/10 p-3.5 flex flex-col items-center text-center hover:scale-[1.02] transition-transform shadow-lg shadow-indigo-500/10"
                      >
                        <div className="h-6 w-6 rounded-full border-2 border-indigo-400 flex items-center justify-center text-indigo-300 text-xs font-black mb-1 animate-pulse">
                          {idx + 1}
                        </div>
                        <span className="text-xs font-bold text-white truncate max-w-full">{lesson.title}</span>
                        <span className="text-[10px] text-indigo-300 font-semibold flex items-center gap-0.5 mt-0.5">
                          <Play className="h-2.5 w-2.5 fill-current" /> Up Next
                        </span>
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={lesson.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/40 p-3.5 flex flex-col items-center text-center opacity-60"
                    >
                      <div className="h-6 w-6 rounded-full border border-slate-700 flex items-center justify-center text-slate-500 text-xs font-bold mb-1">
                        <Lock className="h-3 w-3" />
                      </div>
                      <span className="text-xs font-bold text-slate-400 truncate max-w-full">{lesson.title}</span>
                      <span className="text-[10px] text-slate-500">Locked</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Sessions Table */}
            <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-indigo-400" />
                Recent Practice Sessions
              </h2>

              {recentSessions.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
                  <Sparkles className="h-8 w-8 text-indigo-400/60 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-300">No practice sessions yet</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Complete your first lesson or take a speed test to track your net velocity and accuracy.
                  </p>
                  <Link
                    href="/learn"
                    className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all"
                  >
                    Start First Lesson <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="pb-3">Mode</th>
                        <th className="pb-3">Net WPM</th>
                        <th className="pb-3">Accuracy</th>
                        <th className="pb-3">Consistency</th>
                        <th className="pb-3">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {recentSessions.map((session) => (
                        <tr key={session.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 capitalize text-slate-200">{session.mode}</td>
                          <td className="py-3 font-mono font-bold text-white">{session.wpm}</td>
                          <td className="py-3 text-emerald-400 font-mono">{session.accuracy}%</td>
                          <td className="py-3 text-purple-300 font-mono">{session.consistency}%</td>
                          <td className="py-3 text-slate-400 text-xs">
                            {new Date(session.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
