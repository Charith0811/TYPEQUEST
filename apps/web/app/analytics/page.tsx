'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { TypingSessionRecord } from '@typequest/shared';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { BarChart3, TrendingUp, Target, Activity, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState<TypingSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.getRecentSessions(15).then((data) => {
      setSessions([...data].reverse()); // Chronological order
      setLoading(false);
    });
  }, []);

  const chartData = sessions.map((s, idx) => ({
    name: `Test ${idx + 1}`,
    wpm: Number(s.wpm),
    accuracy: Number(s.accuracy),
    consistency: Number(s.consistency),
  }));

  const avgWpm = sessions.length > 0
    ? Math.round(sessions.reduce((sum, s) => sum + Number(s.wpm), 0) / sessions.length)
    : 0;

  const topWpm = sessions.reduce((max, s) => Math.max(max, Number(s.wpm)), 0);

  const avgConsistency = sessions.length > 0
    ? Math.round(sessions.reduce((sum, s) => sum + Number(s.consistency), 0) / sessions.length)
    : 0;

  // Weak keys diagnostic aggregate
  const keyErrorAgg: Record<string, number> = {};
  sessions.forEach((s) => {
    if (s.weak_keys) {
      Object.entries(s.weak_keys).forEach(([key, count]) => {
        keyErrorAgg[key] = (keyErrorAgg[key] || 0) + count;
      });
    }
  });

  const sortedWeakKeys = Object.entries(keyErrorAgg)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/30 mb-2">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Biometric Keystroke Diagnostics</span>
          </div>
          <h1 className="text-3xl font-black text-white">Performance Analytics</h1>
          <p className="text-sm text-slate-400">Track your velocity curves, accuracy stability, rhythm consistency, and weak key hotspots.</p>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Average Velocity</div>
            <div className="text-3xl font-black text-white">{avgWpm} WPM</div>
            <div className="text-[11px] text-indigo-400 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> Across recent sessions
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Peak Benchmark</div>
            <div className="text-3xl font-black text-indigo-400">{topWpm} WPM</div>
            <div className="text-[11px] text-slate-400 mt-1">Personal all-time best</div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Recorded Tests</div>
            <div className="text-3xl font-black text-white">{sessions.length}</div>
            <div className="text-[11px] text-slate-400 mt-1">Practice sessions saved</div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-5 shadow-lg">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Rhythm Consistency</div>
            <div className="text-3xl font-black text-purple-400">{avgConsistency > 0 ? `${avgConsistency}%` : '--'}</div>
            <div className="text-[11px] text-purple-300 mt-1 flex items-center gap-1">
              <Activity className="h-3.5 w-3.5" /> {avgConsistency >= 80 ? 'Low interval jitter' : 'Rhythm tracking'}
            </div>
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-12 text-center shadow-xl">
            <Sparkles className="h-12 w-12 text-indigo-400/60 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-white">No Typing Telemetry Yet</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              Your biometric charts and weak key analytics will render here as soon as you complete your first lesson or speed test.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/learn"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                Start Learning Path <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/test"
                className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
              >
                Take Speed Test
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* WPM Trend Chart */}
              <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
                <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  Velocity Progression (Net WPM)
                </h2>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                      <YAxis stroke="#64748B" fontSize={11} domain={[0, 'dataMax + 10']} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="wpm"
                        name="Net WPM"
                        stroke="#6366F1"
                        strokeWidth={3}
                        dot={{ fill: '#4F46E5', r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Accuracy Stability Chart */}
              <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
                <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Target className="h-4 w-4 text-emerald-400" />
                  Accuracy Stability Trend (%)
                </h2>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                      <YAxis stroke="#64748B" fontSize={11} domain={[80, 100]} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="accuracy"
                        name="Accuracy %"
                        stroke="#10B981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#accGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Weak Keys Hotspot Diagnostics */}
            <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
              <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-rose-400" />
                Target Key Hotspots (Error Frequency)
              </h2>
              <p className="text-xs text-slate-400 mb-6">Keys that generate the most hesitation or incorrect strokes.</p>

              {sortedWeakKeys.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No key error clusters detected yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {sortedWeakKeys.map(([key, count]) => (
                    <div
                      key={key}
                      className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 flex flex-col items-center text-center"
                    >
                      <span className="font-mono text-2xl font-black text-rose-400 uppercase">{key}</span>
                      <span className="text-xs font-semibold text-slate-400 mt-1">{count} errors</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
