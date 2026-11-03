'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Flame,
  Award,
  Zap,
  BarChart3,
  BookOpen,
  Keyboard,
  Settings,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DataService } from '@/lib/data-service';
import { Profile, UserSettings, calculateLevel, getLevelProgress } from '@typequest/shared';

export function Navbar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    DataService.getProfile().then(setProfile);
    DataService.getUserSettings().then((s) => {
      setSettings(s);
      if (s.theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
    });
  }, [pathname]);

  const toggleTheme = async () => {
    if (!settings) return;
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    const updated = await DataService.updateUserSettings({ theme: newTheme });
    setSettings(updated);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleSound = async () => {
    if (!settings) return;
    const updated = await DataService.updateUserSettings({ sound_enabled: !settings.sound_enabled });
    setSettings(updated);
  };

  const levelInfo = profile ? getLevelProgress(profile.total_xp) : null;

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { href: '/learn', label: 'Learn', icon: BookOpen },
    { href: '/test', label: 'Speed Test', icon: Zap },
    { href: '/practice', label: 'Practice', icon: Keyboard },
    { href: '/leaderboard', label: 'Leagues', icon: Award },
    { href: '/achievements', label: 'Badges', icon: Award },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0B0F19]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <span className="font-mono text-xl font-black text-white">Q</span>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              TYPE<span className="text-indigo-400">QUEST</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Stats & Controls */}
        <div className="flex items-center gap-3">
          {profile && (
            <>
              {/* Streak Badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold" title="Current Daily Streak">
                <Flame className="h-4 w-4 text-amber-400 animate-pulse" />
                <span>{profile.current_streak}</span>
              </div>

              {/* Level Progress */}
              {levelInfo && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold">
                  <span>Lvl {levelInfo.currentLevel}</span>
                  <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                      style={{ width: `${levelInfo.progressPercent}%` }}
                    />
                  </div>
                  <span className="text-slate-400 text-[10px]">{profile.total_xp} XP</span>
                </div>
              )}
            </>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            title={settings?.sound_enabled ? 'Mute typing sounds' : 'Enable typing sounds'}
          >
            {settings?.sound_enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-rose-400" />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            title="Toggle Theme"
          >
            {settings?.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Settings / Profile Link */}
          <Link
            href="/settings"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            title="Settings"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <Link href="/profile" className="flex items-center gap-2 pl-2">
            <img
              src={profile?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces'}
              alt="Profile"
              className="h-8 w-8 rounded-full border border-indigo-500/40 object-cover ring-2 ring-indigo-500/20"
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
