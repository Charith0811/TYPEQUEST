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
import {
  Profile,
  LessonProgress,
  LEARNING_STAGES,
  SEED_COURSES,
} from '@typequest/shared';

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
    return <BrandedLoading message="Loading expedition map..." />;
  }

  const activeCourse = courses.find((c) => c.stage_number === selectedStage) || courses[0];
  const stageMeta = LEARNING_STAGES.find((s) => s.stageNumber === selectedStage) || LEARNING_STAGES[0];
  const isStageUnlocked = profile.total_xp >= stageMeta.requiredXpToUnlock;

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

  const stageProgressPct =
    totalStageLessons > 0 ? Math.round((completedStageLessons / totalStageLessons) * 100) : 0;

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Stage Selector Bar */}
        <div className="mb-8 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex gap-2 min-w-max">
            {LEARNING_STAGES.map((stg) => {
              const isSelected = stg.stageNumber === selectedStage;
              const isUnlocked = profile.total_xp >= stg.requiredXpToUnlock;

              return (
                <button
                  key={stg.stageNumber}
                  onClick={() => setSelectedStage(stg.stageNumber)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-headline font-bold text-xs sm:text-sm uppercase tracking-wider transition-all duration-100 ${
                    isSelected
                      ? 'btn-tactile-primary text-white shadow-tactile-primary'
                      : isUnlocked
                      ? 'bg-surface-container-low border border-white/10 text-on-surface hover:bg-surface-container'
                      : 'bg-surface-container-lowest border border-white/5 text-outline-cyber opacity-60'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">
                    {stg.stageNumber === 1
                      ? 'home'
                      : stg.stageNumber === 2
                      ? 'arrow_upward'
                      : stg.stageNumber === 3
                      ? 'tag'
                      : stg.stageNumber === 4
                      ? 'code'
                      : 'sports_esports'}
                  </span>
                  <span>{stg.title}</span>
                  {!isUnlocked && (
                    <span className="material-symbols-outlined text-xs text-outline-cyber">lock</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage Overview Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-surface-container-low via-surface-container to-primary/10 p-6 sm:p-8 mb-10 shadow-2xl">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-surface-container-high border border-white/10 font-metric text-xs font-bold text-primary uppercase tracking-widest mb-2">
                STAGE {stageMeta.stageNumber} • {stageMeta.subtitle.toUpperCase()}
              </div>
              <h1 className="font-headline text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">
                {activeCourse.title}
              </h1>
              <p className="font-body text-sm text-on-surface-variant max-w-xl mt-1">
                {activeCourse.description}
              </p>
            </div>

            {/* Stage Progress Card */}
            <div className="flex flex-col items-start sm:items-end min-w-[180px] bg-surface-container-lowest/80 p-4 rounded-2xl border border-white/5">
              <div className="font-headline text-xs font-bold text-white mb-1">
                {completedStageLessons} / {totalStageLessons} Lessons Cleared
              </div>
              <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-700"
                  style={{ width: `${stageProgressPct}%` }}
                />
              </div>
              <span className="font-metric text-[11px] font-bold text-secondary mt-1.5">
                {stageProgressPct}% SYNCHRONIZED
              </span>
            </div>
          </div>
        </div>

        {/* Lock Warning if XP required */}
        {!isStageUnlocked && (
          <div className="rounded-2xl border border-tertiary/30 bg-tertiary/10 p-6 mb-10 text-center">
            <span className="material-symbols-outlined text-4xl text-tertiary mb-2">lock</span>
            <h3 className="font-headline text-lg font-bold text-tertiary uppercase">Stage Locked</h3>
            <p className="font-body text-sm text-on-surface-variant max-w-md mx-auto mt-1">
              Earn {stageMeta.requiredXpToUnlock - profile.total_xp} more XP in previous sectors to unlock {stageMeta.title}.
            </p>
          </div>
        )}

        {/* Winding 3D Quest Track Progression */}
        <div className="flex flex-col items-center gap-12 pb-16">
          {activeCourse.units.map((unit) => {
            return (
              <div key={unit.id} className="w-full flex flex-col items-center">
                {/* Unit Header Card */}
                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-surface-container-low p-4 text-center shadow-lg mb-8">
                  <span className="font-metric text-[10px] font-bold uppercase tracking-widest text-primary block">
                    UNIT {unit.position}
                  </span>
                  <h3 className="font-headline text-lg font-black text-white uppercase">{unit.title}</h3>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">{unit.description}</p>
                </div>

                {/* Snake Path Nodes */}
                <div className="flex flex-col items-center gap-10 w-full max-w-sm">
                  {unit.lessons.map((lesson, lIdx) => {
                    const prog = progress[lesson.id];
                    const isCompleted = prog?.completed;

                    let isUnlocked = isStageUnlocked;
                    if (isUnlocked && lIdx > 0) {
                      const prevLesson = unit.lessons[lIdx - 1];
                      isUnlocked = !!progress[prevLesson.id]?.completed;
                    }

                    // Zigzag offset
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
                            className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border transition-all duration-200 cursor-pointer ${
                              isCompleted
                                ? 'bg-secondary text-slate-950 border-secondary shadow-[0_5px_0_#047857] hover:scale-105 active:translate-y-1 active:shadow-[0_1px_0_#047857]'
                                : 'bg-primary-container text-white border-primary shadow-[0_5px_0_#2F2EBE] hover:scale-105 active:translate-y-1 active:shadow-[0_1px_0_#2F2EBE] animate-pulse-subtle'
                            }`}
                          >
                            {isCompleted ? (
                              <span className="material-symbols-outlined text-3xl font-black">check</span>
                            ) : (
                              <span className="material-symbols-outlined text-3xl font-black">play_arrow</span>
                            )}
                          </Link>
                        ) : (
                          <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border border-white/5 bg-surface-container text-outline-cyber shadow-[0_4px_0_#0A0E18] cursor-not-allowed">
                            <span className="material-symbols-outlined text-2xl">lock</span>
                          </div>
                        )}

                        {/* Title pill tooltip */}
                        <div className="absolute left-1/2 -bottom-7 -translate-x-1/2 whitespace-nowrap rounded-lg bg-surface-container border border-white/10 px-2.5 py-0.5 font-metric text-[11px] font-bold text-white shadow-md pointer-events-none">
                          {lesson.title}
                          {isCompleted && (
                            <span className="text-secondary ml-1.5 font-black">★ {prog.best_wpm} WPM</span>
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

      <Footer />
    </div>
  );
}
