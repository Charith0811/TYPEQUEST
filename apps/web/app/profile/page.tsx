'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { DataService } from '@/lib/data-service';
import { Profile, Friendship, getLevelProgress, getLeagueTier } from '@typequest/shared';
import { User, Users, Flame, Trophy, Award, Check, UserPlus, Sparkles } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [displayNameInput, setDisplayNameInput] = useState<string>('');
  const [newFriendUsername, setNewFriendUsername] = useState<string>('');
  const [savedMessage, setSavedMessage] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([DataService.getProfile(), DataService.getFriends()]).then(([p, f]) => {
      setProfile(p);
      setDisplayNameInput(p.display_name || p.username);
      setFriends(f);
      setLoading(false);
    });
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const updated = await DataService.updateProfile({ display_name: displayNameInput });
    setProfile(updated);
    setSavedMessage('Profile updated successfully!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendUsername.trim()) return;
    const newFriend: Friendship = {
      id: `f-${Date.now()}`,
      requester_id: profile?.id || 'demo-user-1234',
      addressee_id: `user-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString(),
      friend_profile: {
        id: `user-${Date.now()}`,
        username: newFriendUsername.trim(),
        display_name: newFriendUsername.trim(),
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=128&h=128&fit=crop&crop=faces',
        total_xp: 500,
        current_streak: 2,
        longest_streak: 5,
        daily_goal: 15,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };
    setFriends([...friends, newFriend]);
    setNewFriendUsername('');
    setSavedMessage('Friend request sent!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  if (loading || !profile) {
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
              src={profile.avatar_url || ''}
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
                  <Flame className="h-4 w-4" /> {profile.current_streak} Day Streak ({profile.longest_streak} Max)
                </span>
                <span className="flex items-center gap-1 text-white">
                  <Trophy className="h-4 w-4 text-indigo-400" /> {profile.total_xp} Total XP
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Edit Profile Form */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-400" />
              Edit Profile
            </h2>

            {savedMessage && (
              <div className="mb-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 p-3 text-xs font-bold text-emerald-300 flex items-center gap-2">
                <Check className="h-4 w-4" /> {savedMessage}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Display Name</label>
                <input
                  type="text"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Daily Practice Goal (Minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={profile.daily_goal}
                  onChange={(e) => setProfile({ ...profile, daily_goal: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-colors"
              >
                Save Changes
              </button>
            </form>
          </div>

          {/* Social Friends Section */}
          <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-400" />
              Typing Guild & Friends
            </h2>

            {/* Add Friend Form */}
            <form onSubmit={handleAddFriend} className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="Enter username to invite..."
                value={newFriendUsername}
                onChange={(e) => setNewFriendUsername(e.target.value)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newFriendUsername.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white border border-slate-700 transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>

            {/* Friends List */}
            <div className="space-y-3">
              {friends.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/60 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={f.friend_profile?.avatar_url || ''}
                      alt={f.friend_profile?.username || ''}
                      className="h-10 w-10 rounded-full object-cover border border-slate-700"
                    />
                    <div>
                      <div className="text-sm font-bold text-white">
                        {f.friend_profile?.display_name || f.friend_profile?.username}
                      </div>
                      <div className="text-xs text-slate-400">
                        {f.friend_profile?.total_xp} XP • {f.friend_profile?.current_streak} Day Streak
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {f.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
