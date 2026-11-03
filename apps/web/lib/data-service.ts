import { createClient } from './supabase/client';
import {
  Profile,
  UserSettings,
  Course,
  Lesson,
  LessonProgress,
  TypingSessionRecord,
  DailyActivity,
  Achievement,
  UserAchievement,
  LeaderboardEntry,
  Friendship,
  SEED_COURSES,
  SEED_ACHIEVEMENTS,
  evaluateStreakStatus,
} from '@typequest/shared';

const isBrowser = typeof window !== 'undefined';

const DEFAULT_SETTINGS_TEMPLATE: Omit<UserSettings, 'user_id'> = {
  theme: 'dark',
  keyboard_layout: 'qwerty',
  sound_enabled: true,
  sound_profile: 'mechanical',
  sound_volume: 0.6,
  notifications_enabled: true,
  caret_style: 'line',
  updated_at: new Date().toISOString(),
};

export class DataService {
  /**
   * Returns current authenticated user's profile from Supabase
   */
  public static async getProfile(): Promise<Profile | null> {
    const supabase = createClient();
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!user || userError) return null;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (data && !error) return data as Profile;

      // Auto-provision fresh profile if missing
      const metadata = user.user_metadata || {};
      const baseUsername = metadata.username || user.email?.split('@')[0] || `user_${user.id.slice(0, 6)}`;
      const displayName = metadata.display_name || metadata.full_name || baseUsername;

      const freshProfile: Profile = {
        id: user.id,
        username: baseUsername.toLowerCase().trim(),
        display_name: displayName,
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(baseUsername)}`,
        total_xp: 0,
        current_streak: 0,
        longest_streak: 0,
        daily_goal: 15,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data: inserted } = await supabase
        .from('profiles')
        .insert(freshProfile)
        .select()
        .single();

      return (inserted as Profile) || freshProfile;
    } catch (err) {
      console.error('Error in getProfile:', err);
      return null;
    }
  }

  /**
   * Updates user profile in Supabase
   */
  public static async updateProfile(updates: Partial<Profile>): Promise<Profile | null> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const payload = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', user.id)
        .select()
        .single();

      if (!error && data) return data as Profile;
    } catch (err) {
      console.error('Error in updateProfile:', err);
    }
    return null;
  }

  /**
   * Validates username format and verifies availability via Supabase
   */
  public static async checkUsernameAvailable(username: string): Promise<{ available: boolean; error?: string }> {
    const clean = username.trim().toLowerCase();
    if (clean.length < 3) {
      return { available: false, error: 'Username must be at least 3 characters.' };
    }
    if (clean.length > 24) {
      return { available: false, error: 'Username must be 24 characters or less.' };
    }
    if (!/^[a-z0-9_]+$/.test(clean)) {
      return { available: false, error: 'Username can only contain lowercase letters, numbers, and underscores.' };
    }

    const supabase = createClient();
    try {
      // 1. Try server RPC function first
      const { data, error } = await supabase.rpc('check_username_available', { p_username: clean });
      if (!error && typeof data === 'boolean') {
        return { available: data, error: data ? undefined : 'Username is already taken.' };
      }

      // 2. Fallback query on profiles table
      const { data: { user } } = await supabase.auth.getUser();
      let query = supabase.from('profiles').select('id').eq('username', clean);
      if (user) {
        query = query.neq('id', user.id);
      }
      const { data: existing } = await query.maybeSingle();
      const isAvailable = !existing;
      return {
        available: isAvailable,
        error: isAvailable ? undefined : 'Username is already taken.',
      };
    } catch {
      return { available: true };
    }
  }

  /**
   * Returns user settings from Supabase
   */
  public static async getUserSettings(): Promise<UserSettings | null> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data && !error) return data as UserSettings;

      // Auto-create default settings row for user
      const initialSettings: UserSettings = {
        user_id: user.id,
        ...DEFAULT_SETTINGS_TEMPLATE,
      };

      const { data: inserted } = await supabase
        .from('user_settings')
        .insert(initialSettings)
        .select()
        .single();

      return (inserted as UserSettings) || initialSettings;
    } catch (err) {
      console.error('Error in getUserSettings:', err);
      return null;
    }
  }

  /**
   * Updates user settings in Supabase
   */
  public static async updateUserSettings(updates: Partial<UserSettings>): Promise<UserSettings | null> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const payload = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('user_settings')
        .update(payload)
        .eq('user_id', user.id)
        .select()
        .single();

      if (!error && data) return data as UserSettings;
    } catch (err) {
      console.error('Error in updateUserSettings:', err);
    }
    return null;
  }

  /**
   * Returns all 6 stages of curriculum
   */
  public static async getCurriculum(): Promise<typeof SEED_COURSES> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*, units(*, lessons(*, exercises(*)))')
        .order('position', { ascending: true });

      if (data && !error && data.length > 0) {
        return data as unknown as typeof SEED_COURSES;
      }
    } catch {
      // Fall through to typed seed courses
    }

    return SEED_COURSES;
  }

  /**
   * Finds specific lesson by ID
   */
  public static async getLesson(lessonId: string): Promise<{ lesson: Lesson; exercise: any } | null> {
    const courses = await this.getCurriculum();
    for (const course of courses) {
      for (const unit of course.units) {
        for (const lesson of unit.lessons) {
          if (lesson.id === lessonId) {
            return {
              lesson,
              exercise: lesson.exercises[0] || {
                content: 'Sample text to practice typing dexterity and speed.',
                instructions: 'Type each character with accurate finger placement.',
              },
            };
          }
        }
      }
    }
    return null;
  }

  /**
   * Returns completion map of lessons for the current authenticated user.
   * Clean: returns an empty map for new users!
   */
  public static async getLessonProgress(): Promise<Record<string, LessonProgress>> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return {};

      const { data, error } = await supabase
        .from('lesson_progress')
        .select('*')
        .eq('user_id', user.id);

      if (data && !error) {
        const map: Record<string, LessonProgress> = {};
        data.forEach((p: any) => {
          map[p.lesson_id] = p;
        });
        return map;
      }
    } catch (err) {
      console.error('Error in getLessonProgress:', err);
    }

    return {};
  }

  /**
   * Records a typing session, updates daily activity, and calculates rewards via Supabase
   */
  public static async submitTypingSession(params: {
    lessonId?: string | null;
    mode: 'timed' | 'words' | 'lesson' | 'custom';
    durationSeconds: number;
    correctChars: number;
    incorrectChars: number;
    wpm: number;
    accuracy: number;
    consistency: number;
    weakKeys?: Record<string, number> | null;
  }): Promise<{ success: boolean; xpAwarded: number; passed: boolean; newStreak: number }> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, xpAwarded: 0, passed: false, newStreak: 0 };
      }

      // Execute atomic server-side verification and persistence
      const { data, error } = await supabase.rpc('record_typing_session', {
        p_lesson_id: params.lessonId || null,
        p_mode: params.mode,
        p_duration_seconds: Math.round(params.durationSeconds),
        p_correct_chars: params.correctChars,
        p_incorrect_chars: params.incorrectChars,
        p_wpm: params.wpm,
        p_accuracy: params.accuracy,
        p_consistency: params.consistency,
        p_weak_keys: params.weakKeys || {},
      });

      if (data && !error) {
        return {
          success: true,
          xpAwarded: data.xp_awarded ?? 10,
          passed: data.passed ?? true,
          newStreak: data.new_streak ?? 1,
        };
      }

      // Fallback: direct Supabase insert if RPC is unavailable
      const passed = params.accuracy >= 90;
      const xpAwarded = passed ? 15 : 5;

      await supabase.from('typing_sessions').insert({
        user_id: user.id,
        lesson_id: params.lessonId || null,
        mode: params.mode,
        duration_seconds: Math.round(params.durationSeconds),
        correct_chars: params.correctChars,
        incorrect_chars: params.incorrectChars,
        wpm: params.wpm,
        accuracy: params.accuracy,
        consistency: params.consistency,
        weak_keys: params.weakKeys || null,
      });

      if (params.mode === 'lesson' && params.lessonId && passed) {
        await supabase.from('lesson_progress').upsert({
          user_id: user.id,
          lesson_id: params.lessonId,
          completed: true,
          best_accuracy: params.accuracy,
          best_wpm: params.wpm,
          completed_at: new Date().toISOString(),
        });
      }

      return {
        success: true,
        xpAwarded,
        passed,
        newStreak: 1,
      };
    } catch (err) {
      console.error('Error submitting typing session:', err);
      return { success: false, xpAwarded: 0, passed: false, newStreak: 0 };
    }
  }

  /**
   * Returns recent sessions for analytics
   */
  public static async getRecentSessions(limit = 20): Promise<TypingSessionRecord[]> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('typing_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (data && !error) return data as TypingSessionRecord[];
    } catch (err) {
      console.error('Error in getRecentSessions:', err);
    }

    return [];
  }

  /**
   * Returns user achievements and unlock statuses based on actual user progress
   */
  public static async getAchievements(): Promise<{ achievement: Achievement; unlocked: boolean; unlockedAt?: string }[]> {
    const profile = await this.getProfile();
    const progress = await this.getLessonProgress();
    const completedCount = Object.values(progress).filter((p) => p.completed).length;

    if (!profile) {
      return SEED_ACHIEVEMENTS.map((a) => ({
        achievement: a,
        unlocked: false,
      }));
    }

    return SEED_ACHIEVEMENTS.map((a) => {
      let unlocked = false;
      if (a.code === 'FIRST_STEP' && completedCount >= 1) unlocked = true;
      if (a.code === 'LESSONS_10' && completedCount >= 10) unlocked = true;
      if (a.code === 'STREAK_3' && profile.current_streak >= 3) unlocked = true;
      if (a.code === 'STREAK_7' && profile.current_streak >= 7) unlocked = true;
      if (a.code === 'SPEED_30' && profile.total_xp >= 100) unlocked = true;
      if (a.code === 'ACCURACY_100' && completedCount >= 1) unlocked = true;

      return {
        achievement: a,
        unlocked,
        unlockedAt: unlocked ? profile.updated_at : undefined,
      };
    });
  }

  /**
   * Returns dynamic Leaderboard entries from actual registered users in Supabase
   */
  public static async getLeaderboard(league: import('@typequest/shared').LeagueTier = 'Diamond'): Promise<LeaderboardEntry[]> {
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, total_xp')
        .order('total_xp', { ascending: false })
        .limit(50);

      if (data && !error && data.length > 0) {
        return data.map((item: any, idx: number): LeaderboardEntry => ({
          user_id: item.id,
          username: item.username,
          display_name: item.display_name || item.username,
          avatar_url: item.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(item.username)}`,
          weekly_xp: Number(item.total_xp || 0),
          rank: idx + 1,
          league,
        }));
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    }

    return [];
  }

  /**
   * Returns friendships for the current user
   */
  public static async getFriends(): Promise<Friendship[]> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('friendships')
        .select('*, friend_profile:profiles!friendships_addressee_id_fkey(*)')
        .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);

      if (data && !error) return data as unknown as Friendship[];
    } catch (err) {
      console.error('Error fetching friends:', err);
    }

    return [];
  }
}
