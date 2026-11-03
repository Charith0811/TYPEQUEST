'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DataService } from '@/lib/data-service';
import { TypeQuestLogo } from '@/components/Logo';
import { TactileButton } from '@/components/cyber/TactileButton';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify and try again.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    const checkResult = await DataService.checkUsernameAvailable(username);
    if (!checkResult.available) {
      setError(checkResult.error || 'This username is already taken. Please choose another.');
      setLoading(false);
      return;
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanDisplayName = fullName.trim() || cleanUsername;

    const supabase = createClient();
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            username: cleanUsername,
            display_name: cleanDisplayName,
            full_name: cleanDisplayName,
          },
        },
      });

      if (authError) {
        if (authError.message.toLowerCase().includes('rate limit')) {
          setError(
            'Email rate limit exceeded. Supabase allows only a few emails per hour by default. To fix this immediately: In your Supabase Dashboard, go to Authentication > Providers > Email and toggle OFF "Confirm email".'
          );
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        if (data.session) {
          const { data: existingProfile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', data.user.id)
            .maybeSingle();

          if (!existingProfile) {
            await supabase.from('profiles').insert({
              id: data.user.id,
              username: cleanUsername,
              display_name: cleanDisplayName,
              avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanUsername)}`,
              total_xp: 0,
              current_streak: 0,
              longest_streak: 0,
              daily_goal: 15,
            });

            await supabase.from('user_settings').insert({
              user_id: data.user.id,
              theme: 'dark',
              keyboard_layout: 'qwerty',
              sound_enabled: true,
              notifications_enabled: true,
              sound_profile: 'mechanical',
              sound_volume: 0.6,
              caret_style: 'line',
            });
          }
        }
      }

      setSuccess(true);
      if (data.session) {
        setTimeout(() => router.push('/dashboard'), 1500);
      } else {
        setNeedsEmailConfirmation(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to create account. Please check your network and try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-headline text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:text-white mb-6"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Back to Home</span>
        </Link>

        <div className="flex justify-center mb-3">
          <TypeQuestLogo size="lg" href="/" />
        </div>
        <h2 className="text-center font-headline text-xl sm:text-2xl font-bold uppercase tracking-tight text-white">
          Academy Enlistment
        </h2>
        <p className="text-center font-body text-xs text-on-surface-variant mt-1">
          Create a fresh typist profile with independent telemetry tracking
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-white/10 bg-surface-container-low p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          {error && (
            <div className="mb-5 rounded-2xl bg-error/15 border border-error/30 p-3.5 text-xs font-metric font-bold text-error flex items-start gap-2.5">
              <span className="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center mx-auto mb-4 animate-bounce-subtle text-secondary">
                <span className="material-symbols-outlined text-3xl">verified</span>
              </div>
              <h3 className="font-headline text-lg font-bold text-white uppercase">
                {needsEmailConfirmation ? 'Check Your Email' : 'Enlistment Complete!'}
              </h3>
              <p className="font-body text-xs text-on-surface-variant mt-2 max-w-xs mx-auto leading-relaxed">
                {needsEmailConfirmation
                  ? `A verification beacon was dispatched to ${email}. Please confirm your address before logging in.`
                  : 'Calibrating neural matrix and launching your clean quest dashboard...'}
              </p>
              {needsEmailConfirmation && (
                <div className="mt-5">
                  <TactileButton variant="primary" size="sm" href="/login">
                    Go to Sign In
                  </TactileButton>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined text-lg absolute left-3.5 top-3 text-on-surface-variant">
                    person
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full rounded-xl border border-white/10 bg-surface-container pl-11 pr-4 py-2.5 font-body text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1.5">
                  Username Handle
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined text-lg absolute left-3.5 top-3 text-on-surface-variant">
                    alternate_email
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="cyber_typist"
                    className="w-full rounded-xl border border-white/10 bg-surface-container pl-11 pr-4 py-2.5 font-body text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                </div>
                <p className="font-metric text-[10px] text-on-surface-variant mt-1">
                  Unique handle displayed on global competitive boards
                </p>
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined text-lg absolute left-3.5 top-3 text-on-surface-variant">
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pilot@typequest.com"
                    className="w-full rounded-xl border border-white/10 bg-surface-container pl-11 pr-4 py-2.5 font-body text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined text-lg absolute left-3.5 top-3 text-on-surface-variant">
                    lock
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-surface-container pl-11 pr-4 py-2.5 font-body text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined text-lg absolute left-3.5 top-3 text-on-surface-variant">
                    lock_reset
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-surface-container pl-11 pr-4 py-2.5 font-body text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <TactileButton variant="primary" type="submit" fullWidth disabled={loading}>
                  {loading ? 'Registering...' : 'Create Account'}
                </TactileButton>
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-white/5 text-center">
            <p className="font-body text-xs text-on-surface-variant">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-headline font-bold text-primary hover:text-white uppercase ml-1"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
