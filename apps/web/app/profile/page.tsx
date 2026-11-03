'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { Profile, Friendship, getLevelProgress, getLeagueTier } from '@typequest/shared';
import { User, Users, Flame, Trophy, Award, Check, UserPlus, Sparkles, AlertCircle, LogOut } from 'lucide-react';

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

    // Check if username changed and validate availability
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
      setSavedMessage('Profile updated successfully!');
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
      setErrorMessage('You cannot add yourself as a friend.');
      return;
    }

    // In a full social backend, you create a friendship request
    setSavedMessage(`Friend request sent to @${targetUsername}!`);
    setNewFriendUsername('');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  if (authLoading || loading || !profile) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-white">
        <Navbar />
        <div className="flex h-96 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        </div>
      </div>
    );
  }

  const levelInfo = getLevelProgress(profile.total_xp);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Profile Header Card */}
        <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 sm:p-8 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <img
              src={profile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(profile.username)}`}
              alt={profile.username}
              className="h-24 w-24 rounded-full border-4 border-indigo-500/40 object-cover shadow-xl"
            />
            <div className="text-center sm:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  {profile.display_name || profile.username}
                </h1>
                <span className="rounded-full bg-indigo-500/20 px-3 py-0.5 text-xs font-bold text-indigo-400 border border-indigo-500/30">
                  @{profile.username}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-semibold text-slate-400 mt-2">
                <span className="flex items-center gap-1 text-purple-400">
                  <Sparkles className="h-4 w-4" /> Level {levelInfo.currentLevel} ({getLeagueTier(profile.total_xp)} Tier)
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <Flame className="h-4 w-4" /> {profile.current_streak} Day Streak
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <Trophy className="h-4 w-4" /> {profile.total_xp} Total XP
                </span>
              </div>
            </div>

            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Two Column Layout: Edit Profile & Friends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Edit Profile Card */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-400" />
              Account & Public Identity
            </h2>

            {savedMessage && (
              <div className="mb-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 p-3 text-xs font-bold text-emerald-300 flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>{savedMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-4 rounded-xl bg-rose-500/20 border border-rose-500/30 p-3 text-xs font-bold text-rose-300 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Full Name (Display Name)</label>
                <input
                  type="text"
                  required
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Username Handle</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-sm font-bold">@</span>
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 pl-8 pr-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    placeholder="username"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Unique handle visible on leaderboards and friends list</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Authenticated Email</label>
                <input
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                />
                <p className="text-[11px] text-slate-500 mt-1">Managed via Supabase Auth</p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>

          {/* Friends & Connections */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" />
              Typist Connections
            </h2>

            <form onSubmit={handleAddFriend} className="flex gap-2 mb-6">
              <input
                type="text"
                value={newFriendUsername}
                onChange={(e) => setNewFriendUsername(e.target.value)}
                placeholder="Enter typist @username"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition-colors"
              >
                <UserPlus className="h-4 w-4" /> Add
              </button>
            </form>

            <div className="space-y-3">
              {friends.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
                  <Users className="h-8 w-8 text-indigo-400/50 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-300">No connections yet</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Search for other typists by their @username to compare velocity and compete on the leaderboards.
                  </p>
                </div>
              ) : (
                friends.map((friend) => {
                  const fp = friend.friend_profile;
                  if (!fp) return null;
                  return (
                    <div
                      key={friend.id}
                      className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-800/80 bg-slate-900/40"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={fp.avatar_url || ''}
                          alt={fp.username}
                          className="h-10 w-10 rounded-full border border-indigo-500/30 object-cover"
                        />
                        <div>
                          <div className="text-sm font-bold text-white">{fp.display_name}</div>
                          <div className="text-xs text-slate-400">@{fp.username}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono font-bold text-amber-400">
                          {fp.current_streak}d streak
                        </div>
                        <div className="text-[11px] text-purple-300">{fp.total_xp} XP</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
