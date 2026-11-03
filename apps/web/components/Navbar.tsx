'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getLevelProgress } from '@typequest/shared';
import { TypeQuestLogo } from './Logo';
import { StreakModal } from './cyber/StreakModal';

export function Navbar() {
  const pathname = usePathname();
  const { user, profile, settings, updateSettings, isLoading } = useAuth();
  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>('dark');
  const [showStreakModal, setShowStreakModal] = useState(false);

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
      <header className="sticky top-0 z-50 border-b border-white/5 bg-surface-container-lowest/90 backdrop-blur-xl shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <TypeQuestLogo size="md" href="/dashboard" />

            {/* Navigation Links */}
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

          {/* User Telemetry & Quick Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {profile && (
              <>
                {/* Streak Pill (Click to open Daily Streak Celebration Modal) */}
                <button
                  onClick={() => setShowStreakModal(true)}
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
      </header>

      {/* Daily Streak Celebration Modal Overlay */}
      {showStreakModal && profile && (
        <StreakModal
          streakDays={profile.current_streak}
          streakFreezeActive={true}
          onClose={() => setShowStreakModal(false)}
        />
      )}
    </>
  );
}
