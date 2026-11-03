'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TypingArena } from '@/components/TypingArena';
import { DataService } from '@/lib/data-service';
import { TactileButton } from '@/components/cyber/TactileButton';
import { Lesson, Exercise } from '@typequest/shared';

export default function LessonPlayerPage() {
  const params = useParams();
  const lessonId = params.lessonId as string;

  const [lessonData, setLessonData] = useState<{ lesson: Lesson; exercise: Exercise } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.getLesson(lessonId).then((data) => {
      setLessonData(data);
      setLoading(false);
    });
  }, [lessonId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-container-lowest text-white">
        <Navbar />
        <div className="flex h-96 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!lessonData) {
    return (
      <div className="min-h-screen bg-surface-container-lowest text-white">
        <Navbar />
        <div className="mx-auto max-w-xl text-center py-20 px-4">
          <h2 className="font-headline text-2xl font-bold uppercase tracking-tight text-white mb-2">
            Module Not Located
          </h2>
          <p className="font-body text-sm text-on-surface-variant mb-6">
            The requested module has not been mapped to the active sector grid.
          </p>
          <TactileButton variant="primary" size="md" href="/learn">
            Return to Learning Path
          </TactileButton>
        </div>
      </div>
    );
  }

  const { lesson, exercise } = lessonData;

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Top Header & Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 font-headline text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Return to Expedition Map</span>
          </Link>

          {/* Criteria Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 font-metric text-xs font-bold text-secondary border border-white/10">
              <span className="material-symbols-outlined text-sm">gps_fixed</span>
              Min {lesson.min_accuracy}% ACC
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 font-metric text-xs font-bold text-primary border border-white/10">
              <span className="material-symbols-outlined text-sm">speed</span>
              Min {lesson.min_wpm} WPM
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 font-metric text-xs font-bold text-tertiary border border-white/10">
              <span className="material-symbols-outlined text-sm">bolt</span>
              +{lesson.xp_reward} XP
            </span>
          </div>
        </div>

        {/* Lesson Instructions Cyber Card */}
        <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 mb-8 shadow-xl relative overflow-hidden">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center border border-white/5 text-primary shrink-0">
              <span className="material-symbols-outlined text-2xl">terminal</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-metric text-[10px] font-bold uppercase tracking-widest text-primary">
                  SECTOR MODULE {lesson.position}
                </span>
              </div>
              <h1 className="font-headline text-xl sm:text-2xl font-black text-white uppercase tracking-tight mt-0.5">
                {lesson.title}
              </h1>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant mt-1">
                {lesson.description}
              </p>
              {exercise.instructions && (
                <div className="mt-3 rounded-xl bg-surface-container border border-white/5 p-3 font-body text-xs text-primary flex items-start gap-2">
                  <span className="material-symbols-outlined text-base shrink-0">tips_and_updates</span>
                  <span>{exercise.instructions}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Typing Arena */}
        <TypingArena
          initialText={exercise.content}
          config={{
            mode: 'lesson',
            minAccuracyRequirement: Number(lesson.min_accuracy),
            minWpmRequirement: Number(lesson.min_wpm),
          }}
          lessonId={lesson.id}
          lessonTitle={lesson.title}
          levelNumber={lesson.position}
          nextLessonHref="/learn"
          showKeyboard={true}
        />
      </main>

      <Footer />
    </div>
  );
}
