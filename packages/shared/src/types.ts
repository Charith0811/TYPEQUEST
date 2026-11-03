export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type LessonType = 'typing' | 'accuracy' | 'speed' | 'code' | 'symbols';
export type SessionMode = 'timed' | 'words' | 'lesson' | 'custom';
export type ThemeMode = 'light' | 'dark' | 'system';
export type KeyboardLayout = 'qwerty' | 'dvorak' | 'colemak';
export type FriendshipStatus = 'pending' | 'accepted' | 'blocked';
export type LeagueTier = 'Bronze' | 'Silver' | 'Gold' | 'Obsidian' | 'Diamond';

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  daily_goal: number; // minutes or XP
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  user_id: string;
  theme: ThemeMode;
  keyboard_layout: KeyboardLayout;
  sound_enabled: boolean;
  sound_profile: 'mechanical' | 'soft' | 'beep';
  sound_volume: number;
  notifications_enabled: boolean;
  caret_style: 'line' | 'block' | 'underline';
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  difficulty: Difficulty;
  position: number;
  is_published: boolean;
  stage_number: number;
  created_at: string;
}

export interface Unit {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  position: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  unit_id: string;
  title: string;
  description: string | null;
  lesson_type: LessonType;
  xp_reward: number;
  position: number;
  is_published: boolean;
  min_accuracy: number;
  min_wpm: number;
  created_at: string;
}

export interface Exercise {
  id: string;
  lesson_id: string;
  exercise_type: string;
  content: string;
  instructions: string | null;
  time_limit: number | null;
  position: number;
}

export interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  best_accuracy: number | null;
  best_wpm: number | null;
  completed_at: string | null;
}

export interface TypingSessionRecord {
  id: string;
  user_id: string;
  lesson_id: string | null;
  mode: SessionMode;
  duration_seconds: number;
  correct_chars: number;
  incorrect_chars: number;
  wpm: number;
  accuracy: number;
  consistency: number;
  weak_keys: Record<string, number> | null;
  created_at: string;
}

export interface DailyActivity {
  id: string;
  user_id: string;
  activity_date: string;
  xp_earned: number;
  practice_seconds: number;
  lessons_completed: number;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  xp_reward: number;
  category: 'streak' | 'speed' | 'accuracy' | 'lessons' | 'special';
  requirement: {
    type: string;
    threshold: number;
  };
}

export interface UserAchievement {
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  challenge_type: 'time' | 'accuracy' | 'wpm' | 'lessons';
  target_value: number;
  xp_reward: number;
  active_date: string;
}

export interface ChallengeProgress {
  id: string;
  user_id: string;
  challenge_id: string;
  current_value: number;
  completed: boolean;
  challenge?: DailyChallenge;
}

export interface XpTransaction {
  id: string;
  user_id: string;
  amount: number;
  source: 'lesson' | 'challenge' | 'streak' | 'achievement' | 'practice';
  reference_id: string | null;
  created_at: string;
}

export interface Friendship {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
  created_at: string;
  friend_profile?: Profile;
}

export interface LeaderboardEntry {
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  weekly_xp: number;
  rank: number;
  league: LeagueTier;
}

export interface LeaderboardSnapshot {
  id: string;
  week_start_date: string;
  league_tier: LeagueTier;
  user_id: string;
  xp_earned: number;
  final_rank: number;
}
