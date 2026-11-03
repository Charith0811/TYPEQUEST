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
  evaluateStreakStatus,
} from '@typequest/shared';

// Default mock profile for mobile demo/offline
const DEFAULT_MOBILE_PROFILE: Profile = {
  id: 'mobile-user-1234',
  username: 'MobileTypist',
  display_name: 'Jordan Lee',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces',
  total_xp: 420,
  current_streak: 5,
  longest_streak: 14,
  daily_goal: 15,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEFAULT_SETTINGS: UserSettings = {
  user_id: 'mobile-user-1234',
  theme: 'dark',
  keyboard_layout: 'qwerty',
  sound_enabled: true,
  sound_profile: 'mechanical',
  sound_volume: 0.6,
  notifications_enabled: true,
  caret_style: 'line',
  updated_at: new Date().toISOString(),
};

let cachedProfile: Profile = DEFAULT_MOBILE_PROFILE;
let cachedSettings: UserSettings = DEFAULT_SETTINGS;
let cachedProgress: Record<string, LessonProgress> = {
  'd1000000-0000-0000-0000-000000000001': {
    id: 'm-prog-1',
    user_id: 'mobile-user-1234',
    lesson_id: 'd1000000-0000-0000-0000-000000000001',
    completed: true,
    best_accuracy: 96.5,
    best_wpm: 28.0,
    completed_at: new Date().toISOString(),
  },
};

export class MobileDataService {
  public static async getProfile(): Promise<Profile> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data && !error) {
          cachedProfile = data as Profile;
          return data as Profile;
        }
      }
    } catch {
      // Offline fallback
    }
    return cachedProfile;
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
      // Offline fallback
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
          cachedProgress = map;
          return map;
        }
      }
    } catch {
      // Offline fallback
    }
    return cachedProgress;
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
    let xp = 15;
    let passed = true;

    if (params.mode === 'lesson' && params.lessonId) {
      const lessonInfo = await this.getLesson(params.lessonId);
      if (lessonInfo) {
        passed = params.accuracy >= lessonInfo.lesson.min_accuracy && params.wpm >= lessonInfo.lesson.min_wpm;
        xp = passed ? lessonInfo.lesson.xp_reward + (params.accuracy >= 100 ? 5 : 0) : 3;

        if (passed) {
          cachedProgress[params.lessonId] = {
            id: `m-prog-${Date.now()}`,
            user_id: cachedProfile.id,
            lesson_id: params.lessonId,
            completed: true,
            best_accuracy: Math.max(cachedProgress[params.lessonId]?.best_accuracy || 0, params.accuracy),
            best_wpm: Math.max(cachedProgress[params.lessonId]?.best_wpm || 0, params.wpm),
            completed_at: new Date().toISOString(),
          };
        }
      }
    }

    cachedProfile.total_xp += xp;
    return {
      success: true,
      xpAwarded: xp,
      passed,
      newStreak: cachedProfile.current_streak,
    };
  }

  public static async getLeaderboard(): Promise<LeaderboardEntry[]> {
    return [
      {
        user_id: 'm-lb-1',
        username: 'VelocityQueen',
        display_name: 'Elena Rostova',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 2840,
        rank: 1,
        league: 'Diamond',
      },
      {
        user_id: 'm-lb-2',
        username: 'KeyMaster_X',
        display_name: 'Kenji Sato',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 2410,
        rank: 2,
        league: 'Diamond',
      },
      {
        user_id: 'mobile-user-1234',
        username: 'MobileTypist',
        display_name: 'Jordan Lee (You)',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces',
        weekly_xp: 1950,
        rank: 3,
        league: 'Diamond',
      },
    ];
  }

  public static async getAchievements(): Promise<{ achievement: Achievement; unlocked: boolean }[]> {
    return SEED_ACHIEVEMENTS.map((a, i) => ({
      achievement: a,
      unlocked: i < 3,
    }));
  }
}
