'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getLevelProgress } from '@typequest/shared';
import { TypingResult } from '@typequest/typing-engine';
import { TypeQuestLogo } from './Logo';
import { StreakModal } from './cyber/StreakModal';
import { LevelCompletedModal } from './cyber/LevelCompletedModal';
import { LevelUpModal } from './cyber/LevelUpModal';
import { AchievementModal } from './cyber/AchievementModal';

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

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, settings, updateSettings, isLoading } = useAuth();
  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>('dark');
  const [activeModal, setActiveModal] = useState<'completed' | 'levelup' | 'achievement' | 'streak' | null>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDark = document.documentElement.classList.contains('dark');
      setCurrentTheme(isDark ? 'dark' : 'light');
    }
  }, [settings]);

  const toggleTheme = async () => {
    const isDark = document.documentElement.classList.contains('dark');
    const newTheme = isDark ? 'light' : 'dark';
    setCurrentTheme(newTheme);

    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('typequest_theme', 'dark');
      } catch (e) {}
    } else {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('typequest_theme', 'light');
      } catch (e) {}
    }

    if (settings) {
      await updateSettings({ theme: newTheme });
    }
  };

  const toggleSound = async () => {
    if (!settings) return;
    await updateSettings({ sound_enabled: !settings.sound_enabled });
  };

  const levelInfo = profile ? getLevelProgress(profile.total_xp) : null;
  const bitsBalance = profile ? Math.max(50, Math.floor(profile.total_xp / 5)) : 0;

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { href: '/learn', label: 'Learn', icon: 'map' },
    { href: '/test', label: 'Speed Trial', icon: 'bolt' },
    { href: '/practice', label: 'Practice', icon: 'keyboard' },
    { href: '/leaderboard', label: 'Leagues', icon: 'emoji_events' },
    { href: '/achievements', label: 'Badges', icon: 'military_tech' },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0b0f19]/95 backdrop-blur-xl shadow-lg">
        {/* Main Navbar Row */}
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 py-2.5">
          {/* Left: Brand Logo & Main Nav */}
          <div className="flex items-center gap-4 lg:gap-6">
            <TypeQuestLogo size="md" href="/dashboard" />

            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all duration-100 ${
                      isActive
                        ? 'btn-tactile-primary text-white shadow-tactile-primary'
                        : 'text-on-surface-variant hover:text-white hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">{link.icon}</span>
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center / Stitch Screens Switcher (Directly matching Stitch Header in screenshots) */}
          <div className="hidden xl:flex items-center gap-1 bg-[#121726] border border-white/10 p-1 rounded-2xl shadow-inner">
            <button
              onClick={() => setActiveModal('completed')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeModal === 'completed'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Level Completed
            </button>

            <button
              onClick={() => setActiveModal('levelup')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeModal === 'levelup'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Level Up
            </button>

            <Link
              href="/learn"
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                pathname === '/learn'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Next Unlocked
            </Link>

            <button
              onClick={() => setActiveModal('achievement')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeModal === 'achievement'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Achievement
            </button>

            <button
              onClick={() => setActiveModal('streak')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeModal === 'streak'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Daily Streak
            </button>
          </div>

          {/* Right: User Telemetry & Quick Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {profile && (
              <>
                {/* Streak Pill */}
                <button
                  onClick={() => setActiveModal('streak')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container border border-white/10 hover:border-tertiary/50 transition-colors cursor-pointer"
                  title="View Daily Streak Protocol"
                >
                  <span className="material-symbols-outlined text-tertiary text-base animate-pulse">
                    local_fire_department
                  </span>
                  <span className="font-metric text-xs font-bold text-tertiary">
                    {profile.current_streak}D
                  </span>
                </button>

                {/* Bits / Gems Pill */}
                <div
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container border border-white/10"
                  title="Bits Currency"
                >
                  <span className="material-symbols-outlined text-secondary text-base">diamond</span>
                  <span className="font-metric text-xs font-bold text-secondary">
                    {bitsBalance} BITS
                  </span>
                </div>

                {/* Level Progress Pill */}
                {levelInfo && (
                  <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-white/10 font-metric text-xs font-bold text-primary">
                    <span>LVL {levelInfo.currentLevel}</span>
                    <div className="w-12 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-container rounded-full transition-all"
                        style={{ width: `${levelInfo.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className="p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors"
              title={settings?.sound_enabled ? 'Mute audio' : 'Enable audio'}
            >
              <span className="material-symbols-outlined text-lg">
                {settings?.sound_enabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors"
              title={currentTheme === 'dark' ? 'Light Theme' : 'Dark Theme'}
            >
              <span className="material-symbols-outlined text-lg">
                {currentTheme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Settings & Profile */}
            {user ? (
              <>
                <Link
                  href="/settings"
                  className="p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors"
                  title="System Settings"
                >
                  <span className="material-symbols-outlined text-lg">tune</span>
                </Link>

                <Link
                  href="/profile"
                  className="flex items-center pl-1"
                  title={profile?.display_name || profile?.username || 'Profile'}
                >
                  <div className="w-8 h-8 rounded-xl bg-surface-container-high border border-primary/40 flex items-center justify-center font-metric text-xs font-bold text-primary">
                    {profile?.display_name?.charAt(0).toUpperCase() ||
                      profile?.username?.charAt(0).toUpperCase() ||
                      'U'}
                  </div>
                </Link>
              </>
            ) : !isLoading ? (
              <Link
                href="/login"
                className="btn-tactile-primary px-3.5 py-1.5 rounded-xl font-headline text-xs font-bold uppercase tracking-wider text-white shadow-tactile-primary"
              >
                Sign In
              </Link>
            ) : null}
          </div>
        </div>

        {/* Mobile / Tablet Stitch Screens Switcher Row */}
        <div className="xl:hidden flex items-center justify-between overflow-x-auto px-4 py-2 border-t border-white/5 gap-1.5 scrollbar-none bg-[#090d16]">
          <button
            onClick={() => setActiveModal('completed')}
            className={`whitespace-nowrap px-2.5 py-1 rounded-lg font-headline text-[11px] font-bold uppercase ${
              activeModal === 'completed'
                ? 'bg-primary-container text-white'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Level Completed
          </button>
          <button
            onClick={() => setActiveModal('levelup')}
            className={`whitespace-nowrap px-2.5 py-1 rounded-lg font-headline text-[11px] font-bold uppercase ${
              activeModal === 'levelup'
                ? 'bg-primary-container text-white'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Level Up
          </button>
          <Link
            href="/learn"
            className={`whitespace-nowrap px-2.5 py-1 rounded-lg font-headline text-[11px] font-bold uppercase ${
              pathname === '/learn'
                ? 'bg-primary-container text-white'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Next Unlocked
          </Link>
          <button
            onClick={() => setActiveModal('achievement')}
            className={`whitespace-nowrap px-2.5 py-1 rounded-lg font-headline text-[11px] font-bold uppercase ${
              activeModal === 'achievement'
                ? 'bg-primary-container text-white'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Achievement
          </button>
          <button
            onClick={() => setActiveModal('streak')}
            className={`whitespace-nowrap px-2.5 py-1 rounded-lg font-headline text-[11px] font-bold uppercase ${
              activeModal === 'streak'
                ? 'bg-primary-container text-white'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Daily Streak
          </button>
        </div>
      </header>

      {/* 1. Level Completed Screen Overlay */}
      {activeModal === 'completed' && (
        <LevelCompletedModal
          result={sampleResult}
          xpAwarded={475}
          onRetry={() => setActiveModal(null)}
          nextLessonHref="/learn"
          lessonTitle="NEON MATRIX PROTOCOL"
          levelNumber={24}
        />
      )}

      {/* 2. Level Up Screen Overlay */}
      {activeModal === 'levelup' && (
        <LevelUpModal
          level={19}
          levelTitle="CYBER VELOCITY WIZARD"
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 3. Achievement Unlock Screen Overlay */}
      {activeModal === 'achievement' && (
        <AchievementModal
          title="SPEED OF LIGHT"
          description="Sustained triple-digit typing velocity for over 60 seconds with 100% precision. The neural core has recognized your mastery over the tactile plane."
          tier="LEGENDARY ACHIEVEMENT • TIER IV"
          xpReward={500}
          gemsReward={150}
          titleUnlocked="Hypersonic Typist"
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* 4. Daily Streak Celebration Screen Overlay */}
      {activeModal === 'streak' && (
        <StreakModal
          streakDays={profile?.current_streak ? Math.max(15, profile.current_streak) : 15}
          streakFreezeActive={true}
          onClose={() => setActiveModal(null)}
        />
      )}
    </>
  );
}
