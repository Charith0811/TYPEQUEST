'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { UserSettings } from '@typequest/shared';
import { Settings as SettingsIcon, Volume2, Monitor, Keyboard, Check } from 'lucide-react';
import { AudioPlayer } from '@/lib/audio-player';

export default function SettingsPage() {
  const router = useRouter();
  const { user, settings: authSettings, updateSettings: updateAuthSettings, isLoading: authLoading } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      DataService.getUserSettings().then((s) => {
        setSettings(s || authSettings);
      });
    }
  }, [user, authLoading, authSettings, router]);

  const update = async (patch: Partial<UserSettings>) => {
    if (!settings) return;
    const updated = await updateAuthSettings(patch);
    if (updated) {
      setSettings(updated);
    } else {
      const fallback = await DataService.updateUserSettings(patch);
      if (fallback) setSettings(fallback);
    }

    if (patch.theme) {
      if (patch.theme === 'dark') {
        document.documentElement.classList.add('dark');
        try { localStorage.setItem('typequest_theme', 'dark'); } catch (e) {}
      } else if (patch.theme === 'light') {
        document.documentElement.classList.remove('dark');
        try { localStorage.setItem('typequest_theme', 'light'); } catch (e) {}
      } else if (patch.theme === 'system') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (isDark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        try { localStorage.removeItem('typequest_theme'); } catch (e) {}
      }
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const testAudio = (profile: any) => {
    AudioPlayer.playKeystroke(profile, settings?.sound_volume || 0.5);
  };

  if (!settings) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-white">
        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-2">
              <SettingsIcon className="h-7 w-7 text-indigo-400" />
              Settings & Preferences
            </h1>
            <p className="text-sm text-slate-400">Configure theme, keystroke audio, caret style, and keyboard layout.</p>
          </div>

          {saved && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Check className="h-3.5 w-3.5" /> Saved
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Theme Section */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Monitor className="h-4 w-4 text-indigo-400" />
              Appearance & Theme
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {(['dark', 'light', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => update({ theme: t })}
                  className={`py-3 rounded-2xl border text-xs font-extrabold capitalize transition-all ${
                    settings.theme === t
                      ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300 shadow-md'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Effects Section */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-indigo-400" />
                Keystroke Audio Feedback
              </h2>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.sound_enabled}
                  onChange={(e) => update({ sound_enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
              </label>
            </div>

            {settings.sound_enabled && (
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2">Switch Profile</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['mechanical', 'soft', 'beep'] as const).map((profile) => (
                      <button
                        key={profile}
                        onClick={() => {
                          update({ sound_profile: profile });
                          testAudio(profile);
                        }}
                        className={`py-3 px-2 rounded-2xl border text-xs font-extrabold capitalize transition-all ${
                          settings.sound_profile === profile
                            ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300 shadow-md'
                            : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {profile} Switch
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>Volume</span>
                    <span>{Math.round(settings.sound_volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.sound_volume}
                    onChange={(e) => update({ sound_volume: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Caret Style & Layout */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-indigo-400" />
              Typing View Options
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">Caret Style</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['line', 'block', 'underline'] as const).map((style) => (
                    <button
                      key={style}
                      onClick={() => update({ caret_style: style })}
                      className={`py-3 rounded-2xl border text-xs font-extrabold capitalize transition-all ${
                        settings.caret_style === style
                          ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300 shadow-md'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">Keyboard Layout</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['qwerty', 'dvorak', 'colemak'] as const).map((layout) => (
                    <button
                      key={layout}
                      onClick={() => update({ keyboard_layout: layout })}
                      className={`py-3 rounded-2xl border text-xs font-extrabold uppercase transition-all ${
                        settings.keyboard_layout === layout
                          ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300 shadow-md'
                          : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {layout}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
