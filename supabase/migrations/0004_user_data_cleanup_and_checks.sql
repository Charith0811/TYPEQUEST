-- ============================================================================
-- TYPEQUEST: User Data Cleanup, Authentication & Availability RPCs
-- Migration 0004: Exact username preservation, availability check & RLS refinements
-- ============================================================================

-- 1. Exact username and full name preservation in handle_new_user
create or replace function public.handle_new_user()
returns trigger as $$
declare
  desired_username text;
  final_username text;
  desired_display_name text;
begin
  -- Extract desired username and display_name from metadata
  desired_username := lower(trim(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))));
  desired_display_name := trim(coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', desired_username));

  -- Check if username already exists in profiles
  if exists (select 1 from public.profiles where lower(username) = desired_username) then
    final_username := desired_username || '_' || substr(new.id::text, 1, 4);
  else
    final_username := desired_username;
  end if;

  insert into public.profiles (
    id,
    username,
    display_name,
    avatar_url,
    total_xp,
    current_streak,
    longest_streak,
    daily_goal,
    created_at,
    updated_at
  ) values (
    new.id,
    final_username,
    desired_display_name,
    coalesce(new.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=128&h=128&fit=crop&crop=faces'),
    0,
    0,
    0,
    15,
    now(),
    now()
  )
  on conflict (id) do update set
    username = excluded.username,
    display_name = excluded.display_name,
    updated_at = now();

  insert into public.user_settings (
    user_id,
    theme,
    keyboard_layout,
    sound_enabled,
    notifications_enabled,
    sound_profile,
    sound_volume,
    caret_style,
    updated_at
  ) values (
    new.id,
    'dark',
    'qwerty',
    true,
    true,
    'mechanical',
    0.60,
    'line',
    now()
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer;

-- 2. Availability RPC for username validation
create or replace function public.check_username_available(p_username text)
returns boolean as $$
declare
  cleaned_username text;
begin
  cleaned_username := lower(trim(p_username));
  if length(cleaned_username) < 3 then
    return false;
  end if;
  return not exists (
    select 1 from public.profiles
    where lower(username) = cleaned_username
    and (auth.uid() is null or id != auth.uid())
  );
end;
$$ language plpgsql security definer;

grant execute on function public.check_username_available(text) to authenticated, anon;

-- 3. Profile insert fallback policy (allows client to initialize profile if trigger is delayed)
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- 4. Clean up any historical dummy or demo records if present
delete from public.profiles where id = '00000000-0000-0000-0000-000000000000' or username in ('TypingPro', 'demo-user-1234');
