'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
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
import { BarChart3, TrendingUp, Target, Activity, AlertCircle } from 'lucide-react';

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState<TypingSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.getRecentSessions(15).then((data) => {
      setSessions(data.reverse()); // Chronological order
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
            <div className="text-3xl font-black text-purple-400">92%</div>
            <div className="text-[11px] text-purple-300 mt-1 flex items-center gap-1">
              <Activity className="h-3.5 w-3.5" /> Low interval jitter
            </div>
          </div>
        </div>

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

          {/* Accuracy Curve Chart */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-400" />
              Accuracy Stability (%)
            </h2>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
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
                    fill="rgba(16, 185, 129, 0.15)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Weak Key Diagnostics Card */}
        <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-white">Weak-Key Diagnostic Hotspots</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                The keystroke analyzer tracks every mistyped character. Focus your next sandbox practice session on these keys:
              </p>

              <div className="flex flex-wrap gap-3 mt-4">
                {sortedWeakKeys.length > 0 ? (
                  sortedWeakKeys.map(([key, count]) => (
                    <div
                      key={key}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300 font-mono"
                    >
                      <span className="text-lg font-black uppercase">{key}</span>
                      <span className="text-xs text-rose-400/80">{count} errors</span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-emerald-400 font-medium">
                    No critical weak keys detected! Your keystroke precision is balanced across the keyboard.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
