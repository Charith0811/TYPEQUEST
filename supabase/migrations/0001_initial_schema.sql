-- ============================================================================
-- TYPEQUEST: Master Database Schema
-- Migration 0001: Tables, Relationships, Constraints, and Indexes
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- Extends Supabase auth.users with public profile and gamification stats
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  avatar_url text,
  total_xp bigint not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  daily_goal integer not null default 15,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. USER SETTINGS
-- User preferences for theme, audio feedback, caret style, and keyboard layout
-- ----------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'system' check (theme in ('light','dark','system')),
  keyboard_layout text not null default 'qwerty' check (keyboard_layout in ('qwerty','dvorak','colemak')),
  sound_enabled boolean not null default true,
  sound_profile text not null default 'mechanical' check (sound_profile in ('mechanical','soft','beep')),
  sound_volume numeric(3,2) not null default 0.50 check (sound_volume between 0.0 and 1.0),
  caret_style text not null default 'line' check (caret_style in ('line','block','underline')),
  notifications_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. COURSES (STAGES)
-- Represents the 6 learning stages (Keyboard Fundamentals, Letter Mastery, etc.)
-- ----------------------------------------------------------------------------
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  difficulty text not null check (difficulty in ('beginner','intermediate','advanced')),
  position integer not null default 0,
  stage_number integer not null default 1,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. UNITS
-- Thematic units within each stage (e.g. Home Row Anchors)
-- ----------------------------------------------------------------------------
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. LESSONS
-- Individual curriculum lessons with completion requirements & rewards
-- ----------------------------------------------------------------------------
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete cascade,
  title text not null,
  description text,
  lesson_type text not null default 'typing' check (lesson_type in ('typing','accuracy','speed','code','symbols')),
  xp_reward integer not null default 10,
  position integer not null default 0,
  is_published boolean not null default false,
  min_accuracy numeric(5,2) not null default 90.00,
  min_wpm numeric(7,2) not null default 10.00,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. EXERCISES
-- Content and drills belonging to each lesson
-- ----------------------------------------------------------------------------
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  exercise_type text not null default 'drill',
  content text not null,
  instructions text,
  time_limit integer,
  position integer not null default 0
);

-- ----------------------------------------------------------------------------
-- 7. LESSON PROGRESS
-- User mastery status per lesson
-- ----------------------------------------------------------------------------
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  best_accuracy numeric(5,2),
  best_wpm numeric(7,2),
  completed_at timestamptz,
  unique(user_id, lesson_id)
);

-- ----------------------------------------------------------------------------
-- 8. TYPING SESSIONS
-- Detailed log of all timed tests, lesson runs, and custom practices
-- ----------------------------------------------------------------------------
create table if not exists public.typing_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  mode text not null check (mode in ('timed','words','lesson','custom')),
  duration_seconds integer not null,
  correct_chars integer not null default 0,
  incorrect_chars integer not null default 0,
  wpm numeric(7,2) not null default 0,
  accuracy numeric(5,2) not null default 0,
  consistency numeric(5,2) not null default 100.00,
  weak_keys jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. DAILY ACTIVITY
-- Aggregates practice time and earned XP per day (for streak tracking & heatmaps)
-- ----------------------------------------------------------------------------
create table if not exists public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_date date not null,
  xp_earned integer not null default 0,
  practice_seconds integer not null default 0,
  lessons_completed integer not null default 0,
  unique(user_id, activity_date)
);

-- ----------------------------------------------------------------------------
-- 10. ACHIEVEMENTS
-- Milestone achievements and badge criteria
-- ----------------------------------------------------------------------------
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  description text,
  icon text,
  xp_reward integer not null default 0,
  category text not null default 'special',
  requirement jsonb not null default '{}'::jsonb
);

-- ----------------------------------------------------------------------------
-- 11. USER ACHIEVEMENTS
-- Unlocked badges per user
-- ----------------------------------------------------------------------------
create table if not exists public.user_achievements (
  user_id uuid references public.profiles(id) on delete cascade,
  achievement_id uuid references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key(user_id, achievement_id)
);

-- ----------------------------------------------------------------------------
-- 12. XP TRANSACTIONS
-- Immutable audit log for all awarded XP
-- ----------------------------------------------------------------------------
create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null check (amount > 0),
  source text not null check (source in ('lesson','challenge','streak','achievement','practice')),
  reference_id uuid,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 13. DAILY CHALLENGES
-- Daily scheduled quests (time, accuracy, speed targets)
-- ----------------------------------------------------------------------------
create table if not exists public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  challenge_type text not null check (challenge_type in ('time','accuracy','wpm','lessons')),
  target_value integer not null,
  xp_reward integer not null default 10,
  active_date date not null
);

-- ----------------------------------------------------------------------------
-- 14. CHALLENGE PROGRESS
-- User progress towards active daily challenges
-- ----------------------------------------------------------------------------
create table if not exists public.challenge_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  challenge_id uuid not null references public.daily_challenges(id) on delete cascade,
  current_value integer not null default 0,
  completed boolean not null default false,
  unique(user_id, challenge_id)
);

-- ----------------------------------------------------------------------------
-- 15. FRIENDSHIPS
-- Social connections, friend requests, and duel challenges
-- ----------------------------------------------------------------------------
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  unique(requester_id, addressee_id),
  check(requester_id <> addressee_id)
);

-- ----------------------------------------------------------------------------
-- 16. LEADERBOARD SNAPSHOTS
-- Weekly league ranks and historical finishes (Bronze, Silver, Gold, Obsidian, Diamond)
-- ----------------------------------------------------------------------------
create table if not exists public.leaderboard_snapshots (
  id uuid primary key default gen_random_uuid(),
  week_start_date date not null,
  league_tier text not null check (league_tier in ('Bronze','Silver','Gold','Obsidian','Diamond')),
  user_id uuid not null references public.profiles(id) on delete cascade,
  xp_earned integer not null default 0,
  final_rank integer not null,
  created_at timestamptz not null default now(),
  unique(week_start_date, user_id)
);

-- ============================================================================
-- INDEXES FOR HIGH-PERFORMANCE QUERIES
-- ============================================================================
create index if not exists idx_lessons_unit on public.lessons(unit_id);
create index if not exists idx_exercises_lesson on public.exercises(lesson_id);
create index if not exists idx_progress_user on public.lesson_progress(user_id);
create index if not exists idx_sessions_user_date on public.typing_sessions(user_id, created_at desc);
create index if not exists idx_activity_user_date on public.daily_activity(user_id, activity_date desc);
create index if not exists idx_xp_user_date on public.xp_transactions(user_id, created_at desc);
create index if not exists idx_challenges_date on public.daily_challenges(active_date);
create index if not exists idx_leaderboard_week on public.leaderboard_snapshots(week_start_date, league_tier, final_rank);
create index if not exists idx_profiles_xp on public.profiles(total_xp desc);
