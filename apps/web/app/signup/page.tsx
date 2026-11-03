'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DataService } from '@/lib/data-service';
import { ArrowLeft, Lock, Mail, User, AlertCircle, CheckCircle2, BadgeCheck } from 'lucide-react';
import { TypeQuestLogo } from '@/components/Logo';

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

    // 1. Password confirmation check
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

    // 2. Username validation & availability check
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
          setError('Email rate limit exceeded. Supabase allows only a few emails per hour by default. To fix this immediately: In your Supabase Dashboard, go to Authentication > Providers > Email and toggle OFF "Confirm email".');
        } else {
          setError(authError.message);
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        // Ensure profile row exists in Supabase profiles table (if session exists)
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
      // If email confirmation is enabled on Supabase, data.session is null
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
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <div className="flex justify-center mb-3">
          <TypeQuestLogo size="lg" href="/" />
        </div>
        <h2 className="text-center text-xl font-bold text-slate-200">Create Your Typist Account</h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-8 shadow-2xl">
          {error && (
            <div className="mb-4 rounded-xl bg-rose-500/20 border border-rose-500/30 p-3 text-xs font-bold text-rose-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center py-6">
              <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto mb-3 animate-bounce" />
              <h3 className="text-lg font-bold text-white">
                {needsEmailConfirmation ? 'Check Your Email' : 'Account Created Successfully!'}
              </h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                {needsEmailConfirmation
                  ? `We've sent a verification link to ${email}. Please confirm your email before signing in.`
                  : 'Initializing your clean quest dashboard...'}
              </p>
              {needsEmailConfirmation && (
                <div className="mt-5">
                  <Link
                    href="/login"
                    className="inline-block rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    Go to Sign In
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Full Name</label>
                <div className="relative">
                  <User className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Johnson"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Username</label>
                <div className="relative">
                  <BadgeCheck className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="swift_keys"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Unique handle visible on leaderboards</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Password</label>
                <div className="relative">
                  <Lock className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-colors disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : 'Get Started'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-400">
              Already have an account?{' '}
              <Link href="/login" className="font-bold text-indigo-400 hover:text-indigo-300">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
