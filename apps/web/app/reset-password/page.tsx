'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { TypeQuestLogo } from '@/components/Logo';
import { TactileButton } from '@/components/cyber/TactileButton';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const supabase = createClient();
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (resetError) {
        setError(resetError.message);
      } else {
        setSent(true);
      }
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-headline text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:text-white mb-6"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Back to Sign In</span>
        </Link>
        <div className="flex justify-center mb-3">
          <TypeQuestLogo size="lg" href="/" />
        </div>
        <h2 className="text-center font-headline text-xl sm:text-2xl font-bold uppercase tracking-tight text-white">
          Reset Password Beacon
        </h2>
        <p className="text-center font-body text-xs text-on-surface-variant mt-1">
          Dispatches a cryptographic password reset token to your verified address
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-3xl border border-white/10 bg-surface-container-low p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          {sent ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center mx-auto mb-3 text-secondary animate-bounce-subtle">
                <span className="material-symbols-outlined text-2xl">mark_email_read</span>
              </div>
              <h3 className="font-headline text-base font-bold text-white uppercase">
                Reset Beacon Dispatched
              </h3>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Check your inbox and spam folder for the access restoration link.
              </p>
              <div className="mt-5">
                <TactileButton variant="primary" size="sm" href="/login">
                  Return to Sign In
                </TactileButton>
              </div>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              {error && (
                <div className="rounded-2xl bg-error/15 border border-error/30 p-3.5 text-xs font-metric font-bold text-error flex items-start gap-2">
                  <span className="material-symbols-outlined text-base shrink-0">error</span>
                  <span>{error}</span>
                </div>
              )}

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

              <div className="pt-2">
                <TactileButton variant="primary" type="submit" fullWidth disabled={loading}>
                  {loading ? 'Transmitting Beacon...' : 'Send Reset Link'}
                </TactileButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
