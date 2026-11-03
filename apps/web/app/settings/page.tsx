'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { UserSettings } from '@typequest/shared';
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
      <div className="min-h-screen bg-surface-container-lowest text-white">
        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 w-full flex-1">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-primary border border-white/10 mb-2">
              <span className="material-symbols-outlined text-sm">tune</span>
              <span>SYSTEM CONFIGURATION</span>
            </div>
            <h1 className="font-headline text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
              Settings & Preferences
            </h1>
            <p className="font-body text-sm text-on-surface-variant mt-1">
              Configure system appearance, tactile keystroke acoustics, caret illumination, and keyboard mapping.
            </p>
          </div>

          {saved && (
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary/15 text-secondary text-xs font-metric font-bold border border-secondary/30">
              <span className="material-symbols-outlined text-sm">check_circle</span> SAVED
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Theme Section */}
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
            <h2 className="font-headline text-base font-bold text-white mb-3 flex items-center gap-2 uppercase">
              <span className="material-symbols-outlined text-primary text-xl">palette</span>
              Appearance & Theme Protocol
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {(['dark', 'light', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => update({ theme: t })}
                  className={`py-3 rounded-xl border font-headline text-xs font-bold uppercase tracking-wider transition-all duration-100 ${
                    settings.theme === t
                      ? 'btn-tactile-primary text-white shadow-tactile-primary'
                      : 'border-white/5 bg-surface-container text-on-surface-variant hover:text-white'
                  }`}
                >
                  {t} Mode
                </button>
              ))}
            </div>
          </div>

          {/* Sound Effects Section */}
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline text-base font-bold text-white flex items-center gap-2 uppercase">
                <span className="material-symbols-outlined text-primary text-xl">volume_up</span>
                Keystroke Audio Feedback
              </h2>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.sound_enabled}
                  onChange={(e) => update({ sound_enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-12 h-6.5 bg-surface-container peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5.5 after:w-5.5 after:transition-all peer-checked:bg-primary-container" />
              </label>
            </div>

            {settings.sound_enabled && (
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-2">
                    Switch Acoustic Profile
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['mechanical', 'soft', 'beep'] as const).map((profile) => (
                      <button
                        key={profile}
                        onClick={() => {
                          update({ sound_profile: profile });
                          testAudio(profile);
                        }}
                        className={`py-3 px-2 rounded-xl border font-headline text-xs font-bold uppercase tracking-wider transition-all duration-100 ${
                          settings.sound_profile === profile
                            ? 'btn-tactile-primary text-white shadow-tactile-primary'
                            : 'border-white/5 bg-surface-container text-on-surface-variant hover:text-white'
                        }`}
                      >
                        {profile} Switch
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-metric text-xs font-bold text-on-surface-variant mb-1">
                    <span>Acoustic Output Volume</span>
                    <span className="text-primary">{Math.round(settings.sound_volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.sound_volume}
                    onChange={(e) => update({ sound_volume: parseFloat(e.target.value) })}
                    className="w-full accent-primary-container cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Caret Style & Layout */}
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
            <h2 className="font-headline text-base font-bold text-white mb-4 flex items-center gap-2 uppercase">
              <span className="material-symbols-outlined text-primary text-xl">keyboard</span>
              Visual Terminal Calibration
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-2">
                  Caret Illumination Style
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['line', 'block', 'underline'] as const).map((style) => (
                    <button
                      key={style}
                      onClick={() => update({ caret_style: style })}
                      className={`py-3 rounded-xl border font-headline text-xs font-bold uppercase tracking-wider transition-all duration-100 ${
                        settings.caret_style === style
                          ? 'btn-tactile-primary text-white shadow-tactile-primary'
                          : 'border-white/5 bg-surface-container text-on-surface-variant hover:text-white'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-2">
                  Keyboard Matrix Layout
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['qwerty', 'dvorak', 'colemak'] as const).map((layout) => (
                    <button
                      key={layout}
                      onClick={() => update({ keyboard_layout: layout })}
                      className={`py-3 rounded-xl border font-headline text-xs font-bold uppercase tracking-wider transition-all duration-100 ${
                        settings.keyboard_layout === layout
                          ? 'btn-tactile-primary text-white shadow-tactile-primary'
                          : 'border-white/5 bg-surface-container text-on-surface-variant hover:text-white'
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
