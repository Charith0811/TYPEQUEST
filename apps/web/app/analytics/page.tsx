'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { TactileButton } from '@/components/cyber/TactileButton';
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

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState<TypingSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    DataService.getRecentSessions(15).then((data) => {
      setSessions([...data].reverse());
      setLoading(false);
    });
  }, []);

  const chartData = sessions.map((s, idx) => ({
    name: `Test ${idx + 1}`,
    wpm: Number(s.wpm),
    accuracy: Number(s.accuracy),
    consistency: Number(s.consistency),
  }));

  const avgWpm =
    sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + Number(s.wpm), 0) / sessions.length)
      : 0;

  const topWpm = sessions.reduce((max, s) => Math.max(max, Number(s.wpm)), 0);

  const avgConsistency =
    sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + Number(s.consistency), 0) / sessions.length)
      : 0;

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
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-primary border border-white/10 mb-2">
            <span className="material-symbols-outlined text-sm">monitoring</span>
            <span>BIOMETRIC KEYSTROKE DIAGNOSTICS</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
            Performance Telemetry
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Track velocity progression curves, accuracy stability, rhythm consistency, and weak key hotspots.
          </p>
        </div>

        {/* Top Summary Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl border border-white/10 bg-surface-container-low p-5 shadow-lg">
            <div className="font-metric text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Average Velocity
            </div>
            <div className="font-metric text-3xl font-black text-white">
              {avgWpm} <span className="text-sm font-bold text-primary">WPM</span>
            </div>
            <div className="font-metric text-[11px] text-primary mt-1 flex items-center gap-1 font-bold">
              <span className="material-symbols-outlined text-xs">trending_up</span> Across recent flights
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-surface-container-low p-5 shadow-lg">
            <div className="font-metric text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Peak Benchmark
            </div>
            <div className="font-metric text-3xl font-black text-primary">
              {topWpm} <span className="text-sm font-bold text-primary">WPM</span>
            </div>
            <div className="font-metric text-[11px] text-on-surface-variant mt-1">Personal all-time best</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-surface-container-low p-5 shadow-lg">
            <div className="font-metric text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Recorded Tests
            </div>
            <div className="font-metric text-3xl font-black text-white">{sessions.length}</div>
            <div className="font-metric text-[11px] text-on-surface-variant mt-1">Telemetry sessions saved</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-surface-container-low p-5 shadow-lg">
            <div className="font-metric text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Rhythm Cadence
            </div>
            <div className="font-metric text-3xl font-black text-secondary">
              {avgConsistency > 0 ? `${avgConsistency}%` : '--'}
            </div>
            <div className="font-metric text-[11px] text-secondary mt-1 flex items-center gap-1 font-bold">
              <span className="material-symbols-outlined text-xs">graphic_eq</span>{' '}
              {avgConsistency >= 80 ? 'Low interval jitter' : 'Rhythm calibration'}
            </div>
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-12 text-center shadow-xl">
            <span className="material-symbols-outlined text-5xl text-primary/50 mb-3">auto_awesome</span>
            <h2 className="font-headline text-xl font-bold text-white uppercase">
              No Telemetry Stream Detected
            </h2>
            <p className="font-body text-sm text-on-surface-variant mt-2 max-w-md mx-auto">
              Your biometric charts and weak key analytics will render here as soon as you complete your first lesson or speed test.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <TactileButton variant="primary" size="md" href="/learn">
                Initialize Learning Path
              </TactileButton>
              <TactileButton variant="dark" size="md" href="/test">
                Take Speed Trial
              </TactileButton>
            </div>
          </div>
        ) : (
          <>
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* WPM Trend Chart */}
              <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
                <h2 className="font-headline text-base font-bold text-white mb-4 flex items-center gap-2 uppercase">
                  <span className="material-symbols-outlined text-primary text-xl">trending_up</span>
                  Velocity Progression (Net WPM)
                </h2>

                <div className="h-64 w-full font-metric">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#262A35" />
                      <XAxis dataKey="name" stroke="#908FA0" fontSize={11} />
                      <YAxis stroke="#908FA0" fontSize={11} domain={[0, 'dataMax + 10']} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F131D',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#DFE2F1',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="wpm"
                        name="Net WPM"
                        stroke="#8083FF"
                        strokeWidth={3}
                        dot={{ fill: '#C0C1FF', r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Accuracy Stability Chart */}
              <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
                <h2 className="font-headline text-base font-bold text-white mb-4 flex items-center gap-2 uppercase">
                  <span className="material-symbols-outlined text-secondary text-xl">gps_fixed</span>
                  Accuracy Stability Trend (%)
                </h2>

                <div className="h-64 w-full font-metric">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4EDEA3" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#4EDEA3" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#262A35" />
                      <XAxis dataKey="name" stroke="#908FA0" fontSize={11} />
                      <YAxis stroke="#908FA0" fontSize={11} domain={[80, 100]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F131D',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#DFE2F1',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="accuracy"
                        name="Accuracy %"
                        stroke="#4EDEA3"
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
            <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
              <h2 className="font-headline text-base font-bold text-white mb-1 flex items-center gap-2 uppercase">
                <span className="material-symbols-outlined text-error text-xl">warning</span>
                Target Key Hotspots (Error Frequency)
              </h2>
              <p className="font-body text-xs text-on-surface-variant mb-6">
                Keys that generate the most hesitation or incorrect strokes in recorded telemetry.
              </p>

              {sortedWeakKeys.length === 0 ? (
                <p className="font-body text-xs text-on-surface-variant py-4">No key error clusters detected yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {sortedWeakKeys.map(([key, count]) => (
                    <div
                      key={key}
                      className="rounded-2xl border border-error/20 bg-error/5 p-4 flex flex-col items-center text-center shadow-[0_3px_0_#690005]"
                    >
                      <span className="font-metric text-2xl font-black text-error uppercase">
                        {key === ' ' ? '␣' : key}
                      </span>
                      <span className="font-metric text-xs font-bold text-on-surface-variant mt-1">
                        {count} ERRORS
                      </span>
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
