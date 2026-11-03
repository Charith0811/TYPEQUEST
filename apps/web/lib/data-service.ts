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
  DailyChallenge,
  LeaderboardEntry,
  Friendship,
  SEED_COURSES,
  SEED_ACHIEVEMENTS,
  evaluateStreakStatus,
} from '@typequest/shared';

const isBrowser = typeof window !== 'undefined';

// Local demo initial state
const DEFAULT_DEMO_PROFILE: Profile = {
  id: 'demo-user-1234',
  username: 'TypingPro',
  display_name: 'Alex Rivera',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces',
  total_xp: 340,
  current_streak: 4,
  longest_streak: 12,
  daily_goal: 15,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEFAULT_SETTINGS: UserSettings = {
  user_id: 'demo-user-1234',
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
  private static getStored<T>(key: string, fallback: T): T {
    if (!isBrowser) return fallback;
    try {
      const item = localStorage.getItem(`typequest_${key}`);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  }

  private static setStored<T>(key: string, value: T): void {
    if (!isBrowser) return;
    try {
      localStorage.setItem(`typequest_${key}`, JSON.stringify(value));
    } catch {
      // Ignore quota errors
    }
  }

  /**
   * Returns current user profile
   */
  public static async getProfile(): Promise<Profile> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (data && !error) return data as Profile;
      }
    } catch {
      // Fall through to local
    }

    return this.getStored<Profile>('profile', DEFAULT_DEMO_PROFILE);
  }

  /**
   * Updates user profile
   */
  public static async updateProfile(updates: Partial<Profile>): Promise<Profile> {
    const current = await this.getProfile();
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() };

    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('profiles').update(updates).eq('id', user.id);
      }
    } catch {
      // Fallback
    }

    this.setStored('profile', updated);
    return updated;
  }

  /**
   * Returns user settings
   */
  public static async getUserSettings(): Promise<UserSettings> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', user.id)
          .single();
        if (data && !error) return data as UserSettings;
      }
    } catch {
      // Fall through
    }

    return this.getStored<UserSettings>('settings', DEFAULT_SETTINGS);
  }

  /**
   * Updates user settings
   */
  public static async updateUserSettings(updates: Partial<UserSettings>): Promise<UserSettings> {
    const current = await this.getUserSettings();
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() };

    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('user_settings').update(updates).eq('user_id', user.id);
      }
    } catch {
      // Fallback
    }

    this.setStored('settings', updated);
    return updated;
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
   * Returns completion map of lessons
   */
  public static async getLessonProgress(): Promise<Record<string, LessonProgress>> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('lesson_progress')
          .select('*')
          .eq('user_id', user.id);
        if (data && !error) {
          const map: Record<string, LessonProgress> = {};
          data.forEach((p: any) => { map[p.lesson_id] = p; });
          return map;
        }
      }
    } catch {
      // Fallback
    }

    // Default pre-completed initial lesson for interactive demonstration
    return this.getStored<Record<string, LessonProgress>>('lesson_progress', {
      'd1000000-0000-0000-0000-000000000001': {
        id: 'prog-1',
        user_id: 'demo-user-1234',
        lesson_id: 'd1000000-0000-0000-0000-000000000001',
        completed: true,
        best_accuracy: 98.2,
        best_wpm: 24.5,
        completed_at: new Date().toISOString(),
      },
    });
  }

  /**
   * Records a typing session, updates daily activity, and calculates rewards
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
          xpAwarded: data.xp_awarded,
          passed: data.passed,
          newStreak: data.new_streak,
        };
      }
    } catch {
      // Fallback to local storage computation
    }

    // Local calculation logic
    let xpAwarded = 10;
    let passed = true;

    if (params.mode === 'lesson' && params.lessonId) {
      const lessonInfo = await this.getLesson(params.lessonId);
      if (lessonInfo) {
        passed = params.accuracy >= lessonInfo.lesson.min_accuracy && params.wpm >= lessonInfo.lesson.min_wpm;
        xpAwarded = passed ? lessonInfo.lesson.xp_reward + (params.accuracy >= 100 ? 5 : 0) : 3;

        if (passed) {
          const progressMap = await this.getLessonProgress();
          progressMap[params.lessonId] = {
            id: `prog-${Date.now()}`,
            user_id: 'demo-user-1234',
            lesson_id: params.lessonId,
            completed: true,
            best_accuracy: Math.max(progressMap[params.lessonId]?.best_accuracy || 0, params.accuracy),
            best_wpm: Math.max(progressMap[params.lessonId]?.best_wpm || 0, params.wpm),
            completed_at: new Date().toISOString(),
          };
          this.setStored('lesson_progress', progressMap);
        }
      }
    } else {
      xpAwarded = Math.min(25, Math.max(5, Math.round(params.durationSeconds / 5)));
    }

    // Save session record
    const sessions = this.getStored<TypingSessionRecord[]>('sessions', []);
    const newSession: TypingSessionRecord = {
      id: `session-${Date.now()}`,
      user_id: 'demo-user-1234',
      lesson_id: params.lessonId || null,
      mode: params.mode,
      duration_seconds: Math.round(params.durationSeconds),
      correct_chars: params.correctChars,
      incorrect_chars: params.incorrectChars,
      wpm: params.wpm,
      accuracy: params.accuracy,
      consistency: params.consistency,
      weak_keys: params.weakKeys || null,
      created_at: new Date().toISOString(),
    };
    sessions.unshift(newSession);
    this.setStored('sessions', sessions.slice(0, 100));

    // Update profile XP and streak
    const profile = await this.getProfile();
    const todayStr = new Date().toISOString().split('T')[0];
    const streakStatus = evaluateStreakStatus(profile.updated_at.split('T')[0], todayStr);
    let newStreak = profile.current_streak;
    if (streakStatus === 'active_pending') {
      newStreak += 1;
    } else if (streakStatus === 'streak_lost') {
      newStreak = 1;
    }

    const updatedProfile = await this.updateProfile({
      total_xp: profile.total_xp + xpAwarded,
      current_streak: newStreak,
      longest_streak: Math.max(profile.longest_streak, newStreak),
    });

    return {
      success: true,
      xpAwarded,
      passed,
      newStreak: updatedProfile.current_streak,
    };
  }

  /**
   * Returns recent sessions for analytics
   */
  public static async getRecentSessions(limit = 20): Promise<TypingSessionRecord[]> {
    const supabase = createClient();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('typing_sessions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(limit);
        if (data && !error && data.length > 0) return data as TypingSessionRecord[];
      }
    } catch {
      // Fallback
    }

    const sessions = this.getStored<TypingSessionRecord[]>('sessions', [
      {
        id: 's-1',
        user_id: 'demo-user-1234',
        lesson_id: null,
        mode: 'timed',
        duration_seconds: 60,
        correct_chars: 210,
        incorrect_chars: 4,
        wpm: 42.0,
        accuracy: 98.1,
        consistency: 91,
        weak_keys: { p: 2, q: 1 },
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 's-2',
        user_id: 'demo-user-1234',
        lesson_id: null,
        mode: 'timed',
        duration_seconds: 30,
        correct_chars: 115,
        incorrect_chars: 3,
        wpm: 46.0,
        accuracy: 97.4,
        consistency: 88,
        weak_keys: { b: 1, v: 2 },
        created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        id: 's-3',
        user_id: 'demo-user-1234',
        lesson_id: null,
        mode: 'timed',
        duration_seconds: 60,
        correct_chars: 245,
        incorrect_chars: 5,
        wpm: 49.0,
        accuracy: 98.0,
        consistency: 94,
        weak_keys: { z: 2 },
        created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
      },
    ]);
    return sessions.slice(0, limit);
  }

  /**
   * Returns achievements and unlock statuses
   */
  public static async getAchievements(): Promise<{ achievement: Achievement; unlocked: boolean; unlockedAt?: string }[]> {
    const profile = await this.getProfile();
    const progress = await this.getLessonProgress();
    const completedCount = Object.values(progress).filter((p) => p.completed).length;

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
        unlockedAt: unlocked ? new Date().toISOString() : undefined,
      };
    });
  }

  /**
   * Returns Leaderboard entries
   */
  public static async getLeaderboard(league = 'Diamond'): Promise<LeaderboardEntry[]> {
    return [
      {
        user_id: 'lb-1',
        username: 'VelocityQueen',
        display_name: 'Elena Rostova',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 2840,
        rank: 1,
        league: 'Diamond',
      },
      {
        user_id: 'lb-2',
        username: 'KeyMaster_X',
        display_name: 'Kenji Sato',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 2410,
        rank: 2,
        league: 'Diamond',
      },
      {
        user_id: 'demo-user-1234',
        username: 'TypingPro',
        display_name: 'Alex Rivera (You)',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 1950,
        rank: 3,
        league: 'Diamond',
      },
      {
        user_id: 'lb-4',
        username: 'ByteRunner',
        display_name: 'Marcus Vance',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 1720,
        rank: 4,
        league: 'Diamond',
      },
      {
        user_id: 'lb-5',
        username: 'SwiftStrike',
        display_name: 'Sophia Chen',
        avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 1450,
        rank: 5,
        league: 'Diamond',
      },
    ];
  }

  /**
   * Returns friendships
   */
  public static async getFriends(): Promise<Friendship[]> {
    return [
      {
        id: 'f-1',
        requester_id: 'demo-user-1234',
        addressee_id: 'f-user-1',
        status: 'accepted',
        created_at: new Date().toISOString(),
        friend_profile: {
          id: 'f-user-1',
          username: 'SwiftStrike',
          display_name: 'Sophia Chen',
          avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop&crop=faces',
          total_xp: 1450,
          current_streak: 6,
          longest_streak: 15,
          daily_goal: 15,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
      {
        id: 'f-2',
        requester_id: 'f-user-2',
        addressee_id: 'demo-user-1234',
        status: 'accepted',
        created_at: new Date().toISOString(),
        friend_profile: {
          id: 'f-user-2',
          username: 'KeyMaster_X',
          display_name: 'Kenji Sato',
          avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=faces',
          total_xp: 2410,
          current_streak: 12,
          longest_streak: 25,
          daily_goal: 20,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
    ];
  }
}
