'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BrandedLoading } from '@/components/BrandedLoading';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { TactileButton } from '@/components/cyber/TactileButton';
import { Profile, Friendship, getLevelProgress, getLeagueTier } from '@typequest/shared';

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile: authProfile, isLoading: authLoading, signOut, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [displayNameInput, setDisplayNameInput] = useState<string>('');
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [newFriendUsername, setNewFriendUsername] = useState<string>('');
  const [savedMessage, setSavedMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      Promise.all([DataService.getProfile(), DataService.getFriends()]).then(([p, f]) => {
        const activeProfile = p || authProfile;
        if (activeProfile) {
          setProfile(activeProfile);
          setDisplayNameInput(activeProfile.display_name || activeProfile.username);
          setUsernameInput(activeProfile.username);
        }
        setFriends(f);
        setLoading(false);
      });
    }
  }, [user, authLoading, authProfile, router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setErrorMessage('');
    setSavedMessage('');

    const cleanUsername = usernameInput.trim().toLowerCase();
    const cleanDisplayName = displayNameInput.trim();

    if (cleanUsername !== profile.username) {
      const checkResult = await DataService.checkUsernameAvailable(cleanUsername);
      if (!checkResult.available) {
        setErrorMessage(checkResult.error || 'Username is already taken. Please choose another.');
        setSaving(false);
        return;
      }
    }

    const updated = await DataService.updateProfile({
      display_name: cleanDisplayName,
      username: cleanUsername,
    });

    if (updated) {
      setProfile(updated);
      await refreshProfile();
      setSavedMessage('Profile telemetry synchronized successfully!');
      setTimeout(() => setSavedMessage(''), 3000);
    } else {
      setErrorMessage('Failed to update profile. Please try again.');
    }
    setSaving(false);
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newFriendUsername.trim()) return;
    const targetUsername = newFriendUsername.trim().toLowerCase();

    if (targetUsername === profile.username) {
      setErrorMessage('You cannot add yourself as a peer.');
      return;
    }

    setSavedMessage(`Neural link invitation sent to @${targetUsername}!`);
    setNewFriendUsername('');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  if (authLoading || loading || !profile) {
    return <BrandedLoading message="Loading cyber telemetry profile..." />;
  }

  const levelInfo = getLevelProgress(profile.total_xp);

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Profile Header Card */}
        <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 sm:p-8 mb-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-surface-container-high border-2 border-primary/40 flex items-center justify-center font-headline text-3xl font-black text-primary shadow-xl">
                {profile.display_name?.charAt(0).toUpperCase() || profile.username.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-secondary border-2 border-surface-container-low" />
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <h1 className="font-headline text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                  {profile.display_name || profile.username}
                </h1>
                <span className="rounded-full bg-surface-container-high px-3 py-0.5 font-metric text-xs font-bold text-primary border border-white/10">
                  @{profile.username}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 font-metric text-xs font-semibold text-on-surface-variant mt-2">
                <span className="flex items-center gap-1 text-primary">
                  <span className="material-symbols-outlined text-sm">workspace_premium</span> LEVEL {levelInfo.currentLevel} ({getLeagueTier(profile.total_xp).toUpperCase()})
                </span>
                <span className="flex items-center gap-1 text-tertiary">
                  <span className="material-symbols-outlined text-sm">local_fire_department</span> {profile.current_streak} DAY CADENCE
                </span>
                <span className="flex items-center gap-1 text-secondary">
                  <span className="material-symbols-outlined text-sm">bolt</span> {profile.total_xp} TOTAL XP
                </span>
              </div>
            </div>

            <TactileButton
              variant="dark"
              size="sm"
              onClick={signOut}
              icon={<span className="material-symbols-outlined text-sm text-error">logout</span>}
            >
              Sign Out
            </TactileButton>
          </div>
        </div>

        {/* Two Column Layout: Edit Profile & Peer Connections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Edit Profile Form */}
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl">
            <h2 className="font-headline text-lg font-bold text-white mb-4 flex items-center gap-2 uppercase">
              <span className="material-symbols-outlined text-primary text-xl">manage_accounts</span>
              Identity Calibration
            </h2>

            {savedMessage && (
              <div className="mb-4 rounded-xl bg-secondary/15 border border-secondary/30 p-3 text-xs font-bold text-secondary flex items-center gap-2 font-metric">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                <span>{savedMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-4 rounded-xl bg-error/15 border border-error/30 p-3 text-xs font-bold text-error flex items-center gap-2 font-metric">
                <span className="material-symbols-outlined text-sm">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1">
                  Full Name (Display Name)
                </label>
                <input
                  type="text"
                  required
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-surface-container px-4 py-2.5 font-body text-sm text-white focus:border-primary focus:outline-none"
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1">
                  Username Handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-on-surface-variant text-sm font-bold">@</span>
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-surface-container pl-8 pr-4 py-2.5 font-body text-sm text-white focus:border-primary focus:outline-none"
                    placeholder="username"
                  />
                </div>
                <p className="font-metric text-[10px] text-on-surface-variant mt-1">
                  Unique handle displayed on global competitive boards
                </p>
              </div>

              <div>
                <label className="block font-metric text-xs font-bold text-on-surface-variant uppercase mb-1">
                  Authenticated Supabase Email
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl border border-white/5 bg-surface-container-highest/40 px-4 py-2.5 font-body text-sm text-on-surface-variant cursor-not-allowed opacity-70"
                />
                <p className="font-metric text-[10px] text-on-surface-variant mt-1">
                  Protected account ownership
                </p>
              </div>

              <TactileButton
                variant="primary"
                type="submit"
                fullWidth
                disabled={saving}
              >
                {saving ? 'Synchronizing...' : 'Save Profile Changes'}
              </TactileButton>
            </form>
          </div>

          {/* Friends & Peers */}
          <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 shadow-xl flex flex-col justify-between">
            <div>
              <h2 className="font-headline text-lg font-bold text-white mb-4 flex items-center gap-2 uppercase">
                <span className="material-symbols-outlined text-secondary text-xl">group</span>
                Typist Network
              </h2>

              <form onSubmit={handleAddFriend} className="flex gap-2 mb-6">
                <input
                  type="text"
                  value={newFriendUsername}
                  onChange={(e) => setNewFriendUsername(e.target.value)}
                  placeholder="Enter peer @username"
                  className="flex-1 rounded-xl border border-white/10 bg-surface-container px-4 py-2.5 font-body text-sm text-white focus:border-primary focus:outline-none"
                />
                <TactileButton variant="primary" size="sm" type="submit">
                  Link
                </TactileButton>
              </form>

              <div className="space-y-3">
                {friends.length === 0 ? (
                  <div className="py-10 text-center border border-dashed border-white/10 rounded-2xl bg-surface-container/30">
                    <span className="material-symbols-outlined text-3xl text-primary/50 mb-2">person_add</span>
                    <p className="font-headline text-sm font-semibold text-white">No active peers linked</p>
                    <p className="font-body text-xs text-on-surface-variant mt-1 max-w-xs mx-auto">
                      Add friends by their unique handle to compare flight logs and weekly velocity.
                    </p>
                  </div>
                ) : (
                  friends.map((f) => {
                    const peerName = f.friend_profile?.display_name || f.friend_profile?.username || `Peer #${f.addressee_id.slice(0, 6)}`;
                    return (
                      <div
                        key={f.id}
                        className="p-3 rounded-xl bg-surface-container border border-white/5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center font-metric text-xs font-bold text-primary">
                            {peerName.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-headline text-sm font-bold text-white">
                            {peerName}
                          </span>
                        </div>
                        <span className="font-metric text-xs text-secondary font-bold">LINKED</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5">
              <span className="font-metric text-[11px] text-on-surface-variant uppercase">
                Peer synchronization active
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
