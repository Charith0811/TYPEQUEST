import { supabase } from './supabase/client';
import {
  Profile,
  UserSettings,
  Course,
  Lesson,
  LessonProgress,
  TypingSessionRecord,
  Achievement,
  LeaderboardEntry,
  SEED_COURSES,
  SEED_ACHIEVEMENTS,
} from '@typequest/shared';

export class MobileDataService {
  public static async getProfile(): Promise<Profile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
        if (data && !error) {
          return data as Profile;
        }

        const metadata = user.user_metadata || {};
        const baseUsername = metadata.username || user.email?.split('@')[0] || `user_${user.id.slice(0, 6)}`;
        const freshProfile: Profile = {
          id: user.id,
          username: baseUsername.toLowerCase().trim(),
          display_name: metadata.display_name || metadata.full_name || baseUsername,
          avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(baseUsername)}`,
          total_xp: 0,
          current_streak: 0,
          longest_streak: 0,
          daily_goal: 15,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        return freshProfile;
      }
    } catch {
      // Offline fallback
    }
    return null;
  }

  public static async getCurriculum(): Promise<typeof SEED_COURSES> {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*, units(*, lessons(*, exercises(*)))')
        .order('position', { ascending: true });
      if (data && !error && data.length > 0) {
        return data as unknown as typeof SEED_COURSES;
      }
    } catch {
      // Fall through to seed courses
    }
    return SEED_COURSES;
  }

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

  public static async getLessonProgress(): Promise<Record<string, LessonProgress>> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase.from('lesson_progress').select('*').eq('user_id', user.id);
        if (data && !error) {
          const map: Record<string, LessonProgress> = {};
          data.forEach((p: any) => { map[p.lesson_id] = p; });
          return map;
        }
      }
    } catch {
      // Offline fallback
    }
    return {};
  }

  public static async submitSession(params: {
    lessonId?: string | null;
    mode: 'timed' | 'words' | 'lesson' | 'custom';
    durationSeconds: number;
    correctChars: number;
    incorrectChars: number;
    wpm: number;
    accuracy: number;
    consistency: number;
  }): Promise<{ success: boolean; xpAwarded: number; passed: boolean; newStreak: number }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, xpAwarded: 0, passed: false, newStreak: 0 };
      }

      const { data, error } = await supabase.rpc('record_typing_session', {
        p_lesson_id: params.lessonId || null,
        p_mode: params.mode,
        p_duration_seconds: Math.round(params.durationSeconds),
        p_correct_chars: params.correctChars,
        p_incorrect_chars: params.incorrectChars,
        p_wpm: params.wpm,
        p_accuracy: params.accuracy,
        p_consistency: params.consistency,
        p_weak_keys: {},
      });

      if (data && !error) {
        return {
          success: true,
          xpAwarded: data.xp_awarded ?? 10,
          passed: data.passed ?? true,
          newStreak: data.new_streak ?? 1,
        };
      }
    } catch (err) {
      console.error('Error submitting mobile typing session:', err);
    }

    return {
      success: true,
      xpAwarded: 10,
      passed: true,
      newStreak: 1,
    };
  }

  public static async getLeaderboard(): Promise<LeaderboardEntry[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, total_xp')
        .order('total_xp', { ascending: false })
        .limit(50);

      if (data && !error && data.length > 0) {
        return data.map((item: any, idx: number) => ({
          user_id: item.id,
          username: item.username,
          display_name: item.display_name || item.username,
          avatar_url: item.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(item.username)}`,
          weekly_xp: Number(item.total_xp || 0),
          rank: idx + 1,
          league: 'Diamond',
        }));
      }
    } catch {
      // Fallback
    }
    return [];
  }

  public static async getAchievements(): Promise<{ achievement: Achievement; unlocked: boolean }[]> {
    const progress = await this.getLessonProgress();
    const completedCount = Object.values(progress).filter((p) => p.completed).length;

    return SEED_ACHIEVEMENTS.map((a) => {
      let unlocked = false;
      if (a.code === 'FIRST_STEP' && completedCount >= 1) unlocked = true;
      if (a.code === 'LESSONS_10' && completedCount >= 10) unlocked = true;
      return {
        achievement: a,
        unlocked,
      };
    });
  }
}
