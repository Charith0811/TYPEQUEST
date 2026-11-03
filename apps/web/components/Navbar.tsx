'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDark = document.documentElement.classList.contains('dark');
      setCurrentTheme(isDark ? 'dark' : 'light');
    }
  }, [settings]);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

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
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-primary/20 bg-[#0b0f19]/95 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.8)]'
            : 'border-b border-white/5 bg-[#0b0f19]/80 backdrop-blur-xl'
        }`}
      >
        {/* Main Navbar Row */}
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 py-2.5">
          {/* Left: Brand Logo & Main Nav with animated sliding indicator */}
          <div className="flex items-center gap-4 lg:gap-6">
            <TypeQuestLogo size="md" href="/dashboard" />

            <nav className="hidden lg:flex items-center gap-1 relative">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-colors duration-150 ${
                      isActive
                        ? 'text-white'
                        : 'text-on-surface-variant hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNavTab"
                        transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                        className="absolute inset-0 rounded-xl btn-tactile-primary shadow-tactile-primary -z-10"
                      />
                    )}
                    <span className="material-symbols-outlined text-base relative z-10">{link.icon}</span>
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center / Stitch Screens Switcher */}
          <div className="hidden xl:flex items-center gap-1 bg-[#121726] border border-white/10 p-1 rounded-2xl shadow-inner">
            <button
              onClick={() => setActiveModal('completed')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeModal === 'completed'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Level Completed
            </button>

            <button
              onClick={() => setActiveModal('levelup')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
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
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeModal === 'achievement'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'text-on-surface-variant hover:text-white hover:bg-white/5'
              }`}
            >
              Achievement
            </button>

            <button
              onClick={() => setActiveModal('streak')}
              className={`px-3 py-1 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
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
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container border border-white/10 hover:border-tertiary/50 transition-colors cursor-pointer active:scale-95"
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
                        className="h-full bg-primary-container rounded-full transition-all duration-500"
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
              className="p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors active:scale-95"
              title={settings?.sound_enabled ? 'Mute audio' : 'Enable audio'}
            >
              <span className="material-symbols-outlined text-lg">
                {settings?.sound_enabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors active:scale-95"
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
                  className="p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors active:scale-95"
                  title="System Settings"
                >
                  <span className="material-symbols-outlined text-lg">tune</span>
                </Link>

                <Link
                  href="/profile"
                  className="flex items-center pl-1"
                  title={profile?.display_name || profile?.username || 'Profile'}
                >
                  <div className="w-8 h-8 rounded-xl bg-surface-container-high border border-primary/40 flex items-center justify-center font-metric text-xs font-bold text-primary hover:scale-105 transition-transform">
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

            {/* Mobile Menu Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              <span className="material-symbols-outlined text-xl">
                {isMobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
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

        {/* Animated Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="lg:hidden border-t border-white/10 bg-[#0b0f19] px-4 py-4 overflow-hidden shadow-2xl"
            >
              <div className="grid grid-cols-2 gap-2">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                        isActive
                          ? 'btn-tactile-primary text-white shadow-tactile-primary'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-white border border-white/5'
                      }`}
                    >
                      <span className="material-symbols-outlined text-base">{link.icon}</span>
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 1. Level Completed Screen Overlay with AnimatePresence */}
      <AnimatePresence>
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
      </AnimatePresence>

      {/* 2. Level Up Screen Overlay with AnimatePresence */}
      <AnimatePresence>
        {activeModal === 'levelup' && (
          <LevelUpModal
            level={19}
            levelTitle="CYBER VELOCITY WIZARD"
            onClose={() => setActiveModal(null)}
          />
        )}
      </AnimatePresence>

      {/* 3. Achievement Unlock Screen Overlay with AnimatePresence */}
      <AnimatePresence>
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
      </AnimatePresence>

      {/* 4. Daily Streak Celebration Screen Overlay with AnimatePresence */}
      <AnimatePresence>
        {activeModal === 'streak' && (
          <StreakModal
            streakDays={profile?.current_streak ? Math.max(15, profile.current_streak) : 15}
            streakFreezeActive={true}
            onClose={() => setActiveModal(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
