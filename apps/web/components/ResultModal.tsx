'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  RotateCcw,
  ArrowRight,
  Share2,
  CheckCircle2,
  XCircle,
  Zap,
  Target,
  Activity,
  Check,
} from 'lucide-react';
import { TypingResult } from '@typequest/typing-engine';

interface ResultModalProps {
  result: TypingResult;
  xpAwarded: number;
  onRetry: () => void;
  nextLessonHref?: string;
}

export function ResultModal({
  result,
  xpAwarded,
  onRetry,
  nextLessonHref,
}: ResultModalProps) {
  const [copied, setCopied] = useState(false);
  const { metrics, passedRequirements, mode } = result;

  const handleShare = () => {
    const text = `🏆 TYPEQUEST Typing Result:\n⚡ WPM: ${metrics.netWpm} | 🎯 Accuracy: ${metrics.accuracy}% | 📈 Consistency: ${metrics.consistency}%\nEarned +${xpAwarded} XP on TypeQuest!`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Find top weak keys
  const weakKeys = Object.values(result.keyStats)
    .filter((k) => k.errors > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl rounded-3xl border border-slate-700 bg-[#151E2E] p-6 sm:p-8 shadow-2xl shadow-indigo-500/10">
        {/* Header Icon & Title */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/30 mb-3">
            <Trophy className="h-8 w-8 text-white animate-bounce-subtle" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            {mode === 'lesson'
              ? passedRequirements
                ? 'Lesson Completed!'
                : 'Keep Practicing!'
              : 'Test Finished!'}
          </h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300 border border-indigo-500/30">
              +{xpAwarded} XP Earned
            </span>
            {mode === 'lesson' && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  passedRequirements
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {passedRequirements ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Passed Criteria
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" /> Requirement Not Met
                  </>
                )}
              </span>
            )}
          </div>
        </div>

        {/* Primary Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="flex flex-col items-center rounded-2xl bg-slate-900/60 border border-slate-800 p-3.5">
            <Zap className="h-5 w-5 text-indigo-400 mb-1" />
            <span className="text-2xl sm:text-3xl font-black text-white">{metrics.netWpm}</span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Net WPM</span>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-slate-900/60 border border-slate-800 p-3.5">
            <Target className="h-5 w-5 text-emerald-400 mb-1" />
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">{metrics.accuracy}%</span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Accuracy</span>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-slate-900/60 border border-slate-800 p-3.5">
            <Activity className="h-5 w-5 text-purple-400 mb-1" />
            <span className="text-2xl sm:text-3xl font-black text-purple-300">{metrics.consistency}%</span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Consistency</span>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-slate-900/60 border border-slate-800 p-3.5">
            <span className="text-xl sm:text-2xl font-black text-slate-200 mt-1">{metrics.elapsedSeconds}s</span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-2">Duration</span>
          </div>
        </div>

        {/* Secondary Diagnostics */}
        <div className="rounded-2xl bg-slate-900/40 border border-slate-800 p-4 mb-6 text-sm text-slate-300">
          <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
            <span className="text-slate-400">Gross Velocity:</span>
            <span className="font-mono font-bold text-white">{metrics.grossWpm} WPM ({metrics.cpm} CPM)</span>
          </div>
          <div className="flex justify-between items-center py-1 border-b border-slate-800/80">
            <span className="text-slate-400">Total Keystrokes:</span>
            <span className="font-mono font-bold text-white">{metrics.totalKeystrokes} ({metrics.correctKeystrokes} correct, {metrics.incorrectKeystrokes} errors)</span>
          </div>
          {weakKeys.length > 0 && (
            <div className="flex justify-between items-center py-1 pt-2">
              <span className="text-rose-400 font-medium">Keys Needing Focus:</span>
              <div className="flex gap-1.5">
                {weakKeys.map((k) => (
                  <span key={k.key} className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono text-xs font-bold border border-rose-500/30">
                    &apos;{k.key}&apos; ({k.errors} err)
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>

          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold py-3 px-4 transition-colors"
            title="Copy result summary"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Share'}
          </button>

          {nextLessonHref && passedRequirements && (
            <Link
              href={nextLessonHref}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 shadow-lg shadow-indigo-600/30 transition-colors"
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
