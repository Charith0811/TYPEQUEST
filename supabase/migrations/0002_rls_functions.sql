-- ============================================================================
-- TYPEQUEST: Security, Row Level Security (RLS) & Server-Side Functions
-- Migration 0002: RLS Policies, Triggers, and Anti-Cheat RPC
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.courses enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.exercises enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.typing_sessions enable row level security;
alter table public.daily_activity enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.friendships enable row level security;
alter table public.leaderboard_snapshots enable row level security;

-- ----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY POLICIES
-- ----------------------------------------------------------------------------

-- Educational Content: Public read-only
drop policy if exists "Allow read access to courses" on public.courses;
create policy "Allow read access to courses" on public.courses for select using (true);

drop policy if exists "Allow read access to units" on public.units;
create policy "Allow read access to units" on public.units for select using (true);

drop policy if exists "Allow read access to lessons" on public.lessons;
create policy "Allow read access to lessons" on public.lessons for select using (true);

drop policy if exists "Allow read access to exercises" on public.exercises;
create policy "Allow read access to exercises" on public.exercises for select using (true);

drop policy if exists "Allow read access to achievements" on public.achievements;
create policy "Allow read access to achievements" on public.achievements for select using (true);

drop policy if exists "Allow read access to daily challenges" on public.daily_challenges;
create policy "Allow read access to daily challenges" on public.daily_challenges for select using (true);

drop policy if exists "Allow read access to leaderboard snapshots" on public.leaderboard_snapshots;
create policy "Allow read access to leaderboard snapshots" on public.leaderboard_snapshots for select using (true);

-- Profiles: Public can view, only owner can update
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- User Settings: Private to user
drop policy if exists "Users can read own settings" on public.user_settings;
create policy "Users can read own settings" on public.user_settings for select using (auth.uid() = user_id);

drop policy if exists "Users can update own settings" on public.user_settings;
create policy "Users can update own settings" on public.user_settings for update using (auth.uid() = user_id);

drop policy if exists "Users can insert own settings" on public.user_settings;
create policy "Users can insert own settings" on public.user_settings for insert with check (auth.uid() = user_id);

-- Lesson Progress: Private to user
drop policy if exists "Users can read own lesson progress" on public.lesson_progress;
create policy "Users can read own lesson progress" on public.lesson_progress for select using (auth.uid() = user_id);

drop policy if exists "Users can upsert own lesson progress" on public.lesson_progress;
create policy "Users can upsert own lesson progress" on public.lesson_progress for all using (auth.uid() = user_id);

-- Typing Sessions: Private to user
drop policy if exists "Users can read own typing sessions" on public.typing_sessions;
create policy "Users can read own typing sessions" on public.typing_sessions for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own typing sessions" on public.typing_sessions;
create policy "Users can insert own typing sessions" on public.typing_sessions for insert with check (auth.uid() = user_id);

-- Daily Activity: Private to user
drop policy if exists "Users can read own daily activity" on public.daily_activity;
create policy "Users can read own daily activity" on public.daily_activity for select using (auth.uid() = user_id);

drop policy if exists "Users can insert/update own daily activity" on public.daily_activity;
create policy "Users can insert/update own daily activity" on public.daily_activity for all using (auth.uid() = user_id);

-- User Achievements: Viewable by everyone for profiles, user can manage own
drop policy if exists "User achievements are viewable by everyone" on public.user_achievements;
create policy "User achievements are viewable by everyone" on public.user_achievements for select using (true);

drop policy if exists "Users can insert own achievements" on public.user_achievements;
create policy "Users can insert own achievements" on public.user_achievements for insert with check (auth.uid() = user_id);

-- XP Transactions: Audit log viewable by user
drop policy if exists "Users can view own xp transactions" on public.xp_transactions;
create policy "Users can view own xp transactions" on public.xp_transactions for select using (auth.uid() = user_id);

-- Challenge Progress: Private to user
drop policy if exists "Users can view own challenge progress" on public.challenge_progress;
create policy "Users can view own challenge progress" on public.challenge_progress for select using (auth.uid() = user_id);

drop policy if exists "Users can update own challenge progress" on public.challenge_progress;
create policy "Users can update own challenge progress" on public.challenge_progress for all using (auth.uid() = user_id);

-- Friendships: Scoped to mutual participants
drop policy if exists "Users can view friendships they are part of" on public.friendships;
create policy "Users can view friendships they are part of" on public.friendships
  for select using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists "Users can create friend requests" on public.friendships;
create policy "Users can create friend requests" on public.friendships
  for insert with check (auth.uid() = requester_id);

drop policy if exists "Users can update friend requests sent to them" on public.friendships;
create policy "Users can update friend requests sent to them" on public.friendships
  for update using (auth.uid() = addressee_id);

drop policy if exists "Users can delete their friendships" on public.friendships;
create policy "Users can delete their friendships" on public.friendships
  for delete using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- ----------------------------------------------------------------------------
-- 3. USER ONBOARDING TRIGGER (handle_new_user)
-- Auto-provisions profiles and user_settings upon Supabase Auth signup
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
declare
  raw_username text;
  unique_username text;
begin
  raw_username := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1));
  unique_username := raw_username || '_' || substr(new.id::text, 1, 4);

  insert into public.profiles (
    id,
    username,
    display_name,
    avatar_url,
    total_xp,
    current_streak,
    longest_streak,
    daily_goal
  ) values (
    new.id,
    unique_username,
    coalesce(new.raw_user_meta_data->>'display_name', raw_username),
    new.raw_user_meta_data->>'avatar_url',
    0,
    0,
    0,
    15
  )
  on conflict (id) do nothing;

  insert into public.user_settings (
    user_id,
    theme,
    keyboard_layout,
    sound_enabled,
    notifications_enabled,
    sound_profile,
    sound_volume,
    caret_style
  ) values (
    new.id,
    'system',
    'qwerty',
    true,
    true,
    'mechanical',
    0.50,
    'line'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4. SERVER-SIDE XP & SESSION VERIFICATION RPC (record_typing_session)
-- Enforces physical anti-cheat constraints, evaluates criteria, and updates XP
-- ----------------------------------------------------------------------------
create or replace function public.record_typing_session(
  p_lesson_id uuid,
  p_mode text,
  p_duration_seconds integer,
  p_correct_chars integer,
  p_incorrect_chars integer,
  p_wpm numeric,
  p_accuracy numeric,
  p_consistency numeric,
  p_weak_keys jsonb
)
returns jsonb as $$
declare
  v_user_id uuid;
  v_xp_awarded integer := 0;
  v_lesson_record record;
  v_passed boolean := true;
  v_last_activity date;
  v_today date := current_date;
  v_new_streak integer;
  v_longest_streak integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Unauthorized';
  end if;

  -- 1. Anti-Cheat: Reject typing speeds that exceed human physiological capacity (> 20 keys/sec or > 240 WPM)
  if p_duration_seconds > 0 and (p_correct_chars + p_incorrect_chars)::float / p_duration_seconds > 20 then
    raise exception 'Keystroke velocity violates physiological constraints';
  end if;

  if p_wpm > 260 or p_accuracy < 0 or p_accuracy > 100 then
    raise exception 'Invalid session statistics';
  end if;

  -- 2. Criteria Evaluation & XP Calculation
  if p_mode = 'lesson' and p_lesson_id is not null then
    select * into v_lesson_record from public.lessons where id = p_lesson_id;
    if not found then
      raise exception 'Lesson not found';
    end if;

    if p_accuracy >= v_lesson_record.min_accuracy and p_wpm >= v_lesson_record.min_wpm then
      v_passed := true;
      v_xp_awarded := v_lesson_record.xp_reward;

      -- Perfect accuracy bonus (+5 XP)
      if p_accuracy >= 100 then
        v_xp_awarded := v_xp_awarded + 5;
      end if;

      -- Update or insert lesson progress
      insert into public.lesson_progress (user_id, lesson_id, completed, best_accuracy, best_wpm, completed_at)
      values (v_user_id, p_lesson_id, true, p_accuracy, p_wpm, now())
      on conflict (user_id, lesson_id) do update set
        completed = true,
        best_accuracy = greatest(public.lesson_progress.best_accuracy, p_accuracy),
        best_wpm = greatest(public.lesson_progress.best_wpm, p_wpm),
        completed_at = now();
    else
      v_passed := false;
      v_xp_awarded := 2; -- Participation XP
    end if;
  else
    -- Practice / Timed test mode: 1 XP per 5 seconds of practice (max 25 XP per test)
    v_xp_awarded := least(25, greatest(3, (p_duration_seconds / 5)));
  end if;

  -- 3. Insert Session Record
  insert into public.typing_sessions (
    user_id, lesson_id, mode, duration_seconds, correct_chars, incorrect_chars,
    wpm, accuracy, consistency, weak_keys, created_at
  ) values (
    v_user_id, p_lesson_id, p_mode, p_duration_seconds, p_correct_chars, p_incorrect_chars,
    p_wpm, p_accuracy, p_consistency, p_weak_keys, now()
  );

  -- 4. Update Daily Activity
  insert into public.daily_activity (user_id, activity_date, xp_earned, practice_seconds, lessons_completed)
  values (v_user_id, v_today, v_xp_awarded, p_duration_seconds, case when v_passed and p_mode = 'lesson' then 1 else 0 end)
  on conflict (user_id, activity_date) do update set
    xp_earned = public.daily_activity.xp_earned + v_xp_awarded,
    practice_seconds = public.daily_activity.practice_seconds + p_duration_seconds,
    lessons_completed = public.daily_activity.lessons_completed + (case when v_passed and p_mode = 'lesson' then 1 else 0 end);

  -- 5. Record XP Transaction
  if v_xp_awarded > 0 then
    insert into public.xp_transactions (user_id, amount, source, reference_id, created_at)
    values (v_user_id, v_xp_awarded, case when p_mode = 'lesson' then 'lesson' else 'practice' end, p_lesson_id, now());
  end if;

  -- 6. Recalculate Streak & Update Profile
  select current_streak, longest_streak into v_new_streak, v_longest_streak
  from public.profiles where id = v_user_id;

  select max(activity_date) into v_last_activity
  from public.daily_activity
  where user_id = v_user_id and activity_date < v_today;

  if v_last_activity is null then
    v_new_streak := 1;
  elsif v_last_activity = v_today - interval '1 day' then
    v_new_streak := v_new_streak + 1;
  elsif v_last_activity < v_today - interval '1 day' then
    v_new_streak := 1;
  end if;

  if v_new_streak > v_longest_streak then
    v_longest_streak := v_new_streak;
  end if;

  update public.profiles
  set total_xp = total_xp + v_xp_awarded,
      current_streak = v_new_streak,
      longest_streak = v_longest_streak,
      updated_at = now()
  where id = v_user_id;

  return jsonb_build_object(
    'success', true,
    'xp_awarded', v_xp_awarded,
    'passed', v_passed,
    'new_streak', v_new_streak
  );
end;
$$ language plpgsql security definer;
