'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { createClient } from './supabase/client';
import { Profile, UserSettings } from '@typequest/shared';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  settings: UserSettings | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<Profile | null>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<UserSettings | null>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  settings: null,
  isLoading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
  updateProfile: async () => null,
  updateSettings: async () => null,
});

export function AuthProvider({ children }: { children: any }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = useCallback(async (authUser: User) => {
    const supabase = createClient();
    try {
      // 1. Fetch Profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      let currentProfile: Profile | null = profileData as Profile | null;

      // If profile does not exist yet (e.g. trigger delayed or bypassed), provision fresh clean profile
      if (!currentProfile && !profileError) {
        const metadata = authUser.user_metadata || {};
        const baseUsername = metadata.username || authUser.email?.split('@')[0] || `user_${authUser.id.slice(0, 6)}`;
        const displayName = metadata.display_name || metadata.full_name || baseUsername;

        const newProfile: Partial<Profile> = {
          id: authUser.id,
          username: baseUsername.toLowerCase().trim(),
          display_name: displayName,
          avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(baseUsername)}`,
          total_xp: 0,
          current_streak: 0,
          longest_streak: 0,
          daily_goal: 15,
        };

        const { data: createdProfile } = await supabase
          .from('profiles')
          .insert(newProfile)
          .select()
          .single();

        if (createdProfile) {
          currentProfile = createdProfile as Profile;
        }
      }

      setProfile(currentProfile);

      // 2. Fetch User Settings
      const { data: settingsData, error: settingsError } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      let currentSettings: UserSettings | null = settingsData as UserSettings | null;

      if (!currentSettings && !settingsError) {
        const newSettings = {
          user_id: authUser.id,
          theme: 'dark' as const,
          keyboard_layout: 'qwerty' as const,
          sound_enabled: true,
          sound_profile: 'mechanical' as const,
          sound_volume: 0.6,
          notifications_enabled: true,
          caret_style: 'line' as const,
        };

        const { data: createdSettings } = await supabase
          .from('user_settings')
          .insert(newSettings)
          .select()
          .single();

        if (createdSettings) {
          currentSettings = createdSettings as UserSettings;
        }
      }

      setSettings(currentSettings);

      // Apply theme
      if (currentSettings?.theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();

    // Check active session
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      setUser(currentUser);
      if (currentUser) {
        fetchUserData(currentUser);
      } else {
        setProfile(null);
        setSettings(null);
        setIsLoading(false);
      }
    }).catch(() => {
      setUser(null);
      setProfile(null);
      setSettings(null);
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const authUser = session?.user || null;
      setUser(authUser);
      if (authUser) {
        await fetchUserData(authUser);
      } else {
        setProfile(null);
        setSettings(null);
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setSettings(null);
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await fetchUserData(user);
    }
  }, [user, fetchUserData]);

  const updateProfile = useCallback(async (updates: Partial<Profile>): Promise<Profile | null> => {
    if (!user) return null;
    const supabase = createClient();
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select()
      .single();

    if (!error && data) {
      const updated = data as Profile;
      setProfile(updated);
      return updated;
    }
    return null;
  }, [user]);

  const updateSettings = useCallback(async (updates: Partial<UserSettings>): Promise<UserSettings | null> => {
    if (!user) return null;
    const supabase = createClient();
    const { data, error } = await supabase
      .from('user_settings')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .select()
      .single();

    if (!error && data) {
      const updated = data as UserSettings;
      setSettings(updated);
      if (updated.theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
      return updated;
    }
    return null;
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        settings,
        isLoading,
        signOut,
        refreshProfile,
        updateProfile,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
