'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { DataService } from '@/lib/data-service';
import {
  Profile,
  LessonProgress,
  LEARNING_STAGES,
  SEED_COURSES,
} from '@typequest/shared';
import {
  Check,
  Lock,
  Star,
  Play,
  Sparkles,
  Zap,
  Flame,
  Award,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

const STAGE_ICONS: Record<string, any> = {
  Sparkles,
  Zap,
  Flame,
  Award,
  TrendingUp,
  ShieldCheck,
};

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

export default function LearnPage() {
  const router = useRouter();
  const { user, profile: authProfile, isLoading: authLoading } = useAuth();
  const [courses, setCourses] = useState<typeof SEED_COURSES>(SEED_COURSES);
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedStage, setSelectedStage] = useState<number>(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      Promise.all([
        DataService.getCurriculum(),
        DataService.getLessonProgress(),
        DataService.getProfile(),
      ]).then(([c, p, prof]) => {
        setCourses(c);
        setProgress(p);
        setProfile(prof || authProfile);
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

  const activeCourse = courses.find((c) => c.stage_number === selectedStage) || courses[0];
  const stageMeta = LEARNING_STAGES.find((s) => s.stageNumber === selectedStage) || LEARNING_STAGES[0];
  const isStageUnlocked = profile.total_xp >= stageMeta.requiredXpToUnlock;

  // Compute completed lessons in current stage
  let totalStageLessons = 0;
  let completedStageLessons = 0;
  activeCourse.units.forEach((u) => {
    u.lessons.forEach((l) => {
      totalStageLessons++;
      if (progress[l.id]?.completed) {
        completedStageLessons++;
      }
    });
  });

  const stageProgressPct = totalStageLessons > 0
    ? Math.round((completedStageLessons / totalStageLessons) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* 6 Stage Selector Bar */}
        <div className="mb-8 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex gap-2 min-w-max">
            {LEARNING_STAGES.map((stg) => {
              const Icon = STAGE_ICONS[stg.badgeIcon] || Sparkles;
              const isSelected = stg.stageNumber === selectedStage;
              const isUnlocked = profile.total_xp >= stg.requiredXpToUnlock;

              return (
                <button
                  key={stg.stageNumber}
                  onClick={() => setSelectedStage(stg.stageNumber)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 scale-[1.02]'
                      : isUnlocked
                      ? 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-950/60 border border-slate-800/60 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{stg.title}</span>
                  {!isUnlocked && <Lock className="h-3 w-3 text-slate-500" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage Overview Banner */}
        <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-[#121A2E] to-[#151E2E] p-6 sm:p-8 mb-10 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Stage {stageMeta.stageNumber} • {stageMeta.subtitle}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                {activeCourse.title}
              </h1>
              <p className="text-sm text-slate-400 max-w-xl mt-1">
                {activeCourse.description}
              </p>
            </div>

            {/* Stage Progress Pill */}
            <div className="flex flex-col items-end min-w-[160px]">
              <div className="text-sm font-bold text-slate-300 mb-1">
                {completedStageLessons} of {totalStageLessons} Lessons
              </div>
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${stageProgressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-400 mt-1">{stageProgressPct}% Completed</span>
            </div>
          </div>
        </div>

        {/* Lock Notice if XP not reached */}
        {!isStageUnlocked && (
          <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 mb-10 text-center">
            <Lock className="h-8 w-8 text-amber-400 mx-auto mb-2 animate-bounce" />
            <h3 className="text-lg font-bold text-amber-300">Stage Locked</h3>
            <p className="text-sm text-slate-300 max-w-md mx-auto mt-1">
              Earn {stageMeta.requiredXpToUnlock - profile.total_xp} more XP in previous stages to unlock {stageMeta.title}.
            </p>
          </div>
        )}

        {/* Duolingo Winding Path Progression */}
        <div className="flex flex-col items-center gap-12 pb-16">
          {activeCourse.units.map((unit, uIdx) => {
            return (
              <div key={unit.id} className="w-full flex flex-col items-center">
                {/* Unit Header Card */}
                <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#121A2A] p-4 text-center shadow-lg mb-8">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">
                    Unit {unit.position}
                  </span>
                  <h3 className="text-lg font-black text-white">{unit.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{unit.description}</p>
                </div>

                {/* Snake Path Nodes */}
                <div className="flex flex-col items-center gap-8 w-full max-w-sm">
                  {unit.lessons.map((lesson, lIdx) => {
                    const prog = progress[lesson.id];
                    const isCompleted = prog?.completed;

                    // A lesson is unlocked if previous lesson is completed or it is the first lesson of stage 1
                    let isUnlocked = isStageUnlocked;
                    if (isUnlocked && lIdx > 0) {
                      const prevLesson = unit.lessons[lIdx - 1];
                      isUnlocked = !!progress[prevLesson.id]?.completed;
                    }

                    // Duolingo wavy offsets (center, right, center, left, center)
                    const offsetSequence = [0, 48, 0, -48];
                    const xOffset = offsetSequence[lIdx % offsetSequence.length];

                    return (
                      <div
                        key={lesson.id}
                        style={{ transform: `translateX(${xOffset}px)` }}
                        className="relative group transition-transform duration-200"
                      >
                        {isUnlocked ? (
                          <Link
                            href={`/learn/${lesson.id}`}
                            className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl border-2 transition-all duration-300 hover:scale-110 shadow-xl ${
                              isCompleted
                                ? 'bg-gradient-to-tr from-emerald-600 to-emerald-500 border-emerald-400 text-white shadow-emerald-500/20'
                                : 'bg-gradient-to-tr from-indigo-600 to-indigo-500 border-indigo-400 text-white shadow-indigo-500/30 animate-pulse'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-8 w-8 stroke-[3]" />
                            ) : (
                              <Play className="h-8 w-8 fill-white translate-x-0.5" />
                            )}
                          </Link>
                        ) : (
                          <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-3xl border-2 border-slate-800 bg-slate-900/80 text-slate-600 cursor-not-allowed">
                            <Lock className="h-6 w-6" />
                          </div>
                        )}

                        {/* Title pill tooltip */}
                        <div className="absolute left-1/2 -bottom-7 -translate-x-1/2 whitespace-nowrap rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-1 text-[11px] font-bold text-slate-200 shadow-md pointer-events-none">
                          {lesson.title}
                          {isCompleted && (
                            <span className="text-emerald-400 ml-1.5">★ {prog.best_wpm} WPM</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
