'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TypeQuestLogo } from '@/components/Logo';
import { TactileButton } from '@/components/cyber/TactileButton';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        if (authError.message.toLowerCase().includes('email not confirmed')) {
          setError(
            'Email not confirmed. Please click the confirmation link in your inbox, or in your Supabase Dashboard: go to Authentication > Users, click "..." on your user, and click "Auto Confirm User".'
          );
        } else {
          setError(authError.message || 'Invalid email or password.');
        }
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push('/dashboard');
      } else {
        setError('Unable to initialize session. Please check your credentials.');
        setLoading(false);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to authenticate. Please check your connection.');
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
          Terminal Access
        </h2>
        <p className="text-center font-body text-xs text-on-surface-variant mt-1">
          Authenticate to sync typing telemetry and flight logs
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

          <form onSubmit={handleLogin} className="space-y-4">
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
              <div className="flex justify-between items-center mb-1.5">
                <label className="font-metric text-xs font-bold text-on-surface-variant uppercase">
                  Password
                </label>
                <Link
                  href="/reset-password"
                  className="font-metric text-xs text-primary hover:text-white uppercase font-bold"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined text-lg absolute left-3.5 top-3 text-on-surface-variant">
                  lock
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-surface-container pl-11 pr-4 py-2.5 font-body text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <TactileButton variant="primary" type="submit" fullWidth disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In'}
              </TactileButton>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-white/5 text-center">
            <p className="font-body text-xs text-on-surface-variant">
              New cadet to the academy?{' '}
              <Link
                href="/signup"
                className="font-headline font-bold text-primary hover:text-white uppercase ml-1"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
