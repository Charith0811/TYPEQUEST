'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { TypingArena } from '@/components/TypingArena';
import { DataService } from '@/lib/data-service';
import { Lesson, Exercise } from '@typequest/shared';
import { ArrowLeft, Target, Zap, Award, Info } from 'lucide-react';

export default function LessonPlayerPage() {
  const params = useParams();
  const router = useRouter();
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
      <div className="min-h-screen bg-[#0B0F19] text-white">
        <Navbar />
        <div className="flex h-96 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!lessonData) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-white">
        <Navbar />
        <div className="mx-auto max-w-xl text-center py-20">
          <h2 className="text-2xl font-bold text-white mb-2">Lesson Not Found</h2>
          <p className="text-slate-400 mb-6">The requested lesson does not exist in the curriculum.</p>
          <Link href="/learn" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold">
            Back to Learning Path
          </Link>
        </div>
      </div>
    );
  }

  const { lesson, exercise } = lessonData;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Top Header & Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/learn"
            className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Path</span>
          </Link>

          {/* Criteria Pills */}
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30">
              <Target className="h-3.5 w-3.5" />
              Min {lesson.min_accuracy}% Accuracy
            </span>
            <span className="flex items-center gap-1 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/30">
              <Zap className="h-3.5 w-3.5" />
              Min {lesson.min_wpm} WPM
            </span>
            <span className="flex items-center gap-1 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-bold text-purple-300 border border-purple-500/30">
              <Award className="h-3.5 w-3.5" />
              +{lesson.xp_reward} XP
            </span>
          </div>
        </div>

        {/* Lesson Instructions Card */}
        <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 mb-8 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Info className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white">{lesson.title}</h1>
              <p className="text-sm text-slate-300 mt-1">{lesson.description}</p>
              {exercise.instructions && (
                <div className="mt-3 rounded-xl bg-slate-900/60 border border-slate-800 p-3 text-xs text-indigo-300 font-medium">
                  💡 <strong>Tip:</strong> {exercise.instructions}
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
          nextLessonHref="/learn"
          showKeyboard={true}
        />
      </main>
    </div>
  );
}
