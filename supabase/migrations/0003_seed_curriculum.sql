-- ============================================================================
-- TYPEQUEST: Seed Data for 6 Learning Stages, Achievements, and Daily Challenges
-- Migration 0003: Curriculum & Gamification Seed Data
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. COURSES (6 Progressive Stages)
-- ----------------------------------------------------------------------------
insert into public.courses (id, title, description, difficulty, position, stage_number, is_published)
values
  ('11111111-1111-1111-1111-111111111111', 'Keyboard Fundamentals', 'Master the home row keys (ASDF JKL;), hand posture, and spatial keyboard awareness.', 'beginner', 1, 1, true),
  ('22222222-2222-2222-2222-222222222222', 'Letter Mastery', 'Expand reaches to top row (QWERTY) and bottom row (ZXCVBNM) with accurate finger extensions.', 'beginner', 2, 2, true),
  ('33333333-3333-3333-3333-333333333333', 'Word Building', 'Transition from single keystrokes to fluid n-grams, common words, and muscle memory patterns.', 'intermediate', 3, 3, true),
  ('44444444-4444-4444-4444-444444444444', 'Sentence Mastery', 'Master the shift key, commas, periods, quotation marks, and natural prose cadences.', 'intermediate', 4, 4, true),
  ('55555555-5555-5555-5555-555555555555', 'Speed Training', 'Increase velocity and endurance with targeted interval sprints and rhythm training.', 'advanced', 5, 5, true),
  ('66666666-6666-6666-6666-666666666666', 'Professional Typing', 'Master programming syntax, braces, brackets, operators, and technical documentation.', 'advanced', 6, 6, true)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  difficulty = excluded.difficulty,
  position = excluded.position,
  stage_number = excluded.stage_number,
  is_published = excluded.is_published;

-- ----------------------------------------------------------------------------
-- 2. STAGE 1 UNITS & LESSONS (Keyboard Fundamentals)
-- ----------------------------------------------------------------------------
insert into public.units (id, course_id, title, description, position)
values
  ('b1000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Home Row Anchors', 'Position index fingers on F and J bumps and anchor your hands.', 1),
  ('b1000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Middle & Ring Companions', 'Engage middle fingers on D & K and ring fingers on S & L.', 2),
  ('b1000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Full Home Row & Space', 'Combine all eight fingers with thumb spacebar coordination.', 3),
  ('b1000000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Fundamentals Checkpoint', 'Prove muscle memory on the home row before advancing.', 4)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position;

-- Lessons for Unit 1 (Stage 1)
insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 'F & J Index Anchors', 'Feel the tactile bumps on F and J with your left and right index fingers.', 'typing', 15, 1, true, 90.0, 10.0),
  ('d1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000001', 'D & K Middle Keys', 'Tap D with left middle finger and K with right middle finger.', 'typing', 15, 2, true, 90.0, 10.0),
  ('d1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000001', 'S & L Ring Keys', 'Add ring fingers on S and L while keeping index fingers anchored.', 'typing', 15, 3, true, 90.0, 10.0),
  ('d1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000001', 'A & Semicolon Pinkies', 'Engage pinky fingers on A and semicolon.', 'typing', 15, 4, true, 90.0, 10.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

-- Exercises for Stage 1 Unit 1 Lessons
insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e1000000-0000-0000-0000-000000000001', 'd1000000-0000-0000-0000-000000000001', 'drill', 'fff jjj fjf jfj fff jjj ff jj fj jf fjj fff jjj fjf', 'Keep wrists floating above desk. Tap F with left index and J with right index.', 1),
  ('e1000000-0000-0000-0000-000000000002', 'd1000000-0000-0000-0000-000000000002', 'drill', 'ddd kkk dfk fkd ddd kkk fdf jkj df jk kfd fkd dff kjj', 'Use middle fingers for D and K. Return to resting posture after each tap.', 1),
  ('e1000000-0000-0000-0000-000000000003', 'd1000000-0000-0000-0000-000000000003', 'drill', 'sss lll sdf jkl sss lll fs jl sl ls sfd jlk fds jkl', 'Ring fingers control S and L. Do not look down at the keyboard.', 1),
  ('e1000000-0000-0000-0000-000000000004', 'd1000000-0000-0000-0000-000000000004', 'drill', 'asdf jkl; asdf jkl; a;a ;a; asdf jkl; a; sl dk fj', 'Pinky fingers lightly rest on A and semicolon. Keep all fingers on the home row.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- Lessons for Unit 2 (Stage 1)
insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d1000000-0000-0000-0000-000000000005', 'b1000000-0000-0000-0000-000000000002', 'Left Hand Patterns', 'Fluid left-hand transitions between A, S, D, and F.', 'typing', 15, 1, true, 90.0, 12.0),
  ('d1000000-0000-0000-0000-000000000006', 'b1000000-0000-0000-0000-000000000002', 'Right Hand Patterns', 'Fluid right-hand transitions between J, K, L, and Semicolon.', 'typing', 15, 2, true, 90.0, 12.0),
  ('d1000000-0000-0000-0000-000000000007', 'b1000000-0000-0000-0000-000000000002', 'H & G Inward Reaches', 'Reach inward with index fingers to hit G and H without shifting wrists.', 'typing', 15, 3, true, 90.0, 12.0),
  ('d1000000-0000-0000-0000-000000000008', 'b1000000-0000-0000-0000-000000000002', 'Alternating Harmony', 'Alternate between left and right hands rhythmically.', 'typing', 15, 4, true, 90.0, 12.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e1000000-0000-0000-0000-000000000005', 'd1000000-0000-0000-0000-000000000005', 'drill', 'asdf fdsa asdf fda saf das fas fad sad daf asdf fad', 'Left hand only. Maintain even rhythm.', 1),
  ('e1000000-0000-0000-0000-000000000006', 'd1000000-0000-0000-0000-000000000006', 'drill', 'jkl; ;lkj jkl; klj ljk l;k jlk lkj jkl; kjl l;j', 'Right hand only. Keep shoulders relaxed.', 1),
  ('e1000000-0000-0000-0000-000000000007', 'd1000000-0000-0000-0000-000000000007', 'drill', 'f g f j h j fgf jhj fg jh gf hj fag jah had gaf hag', 'Index fingers stretch laterally to G and H and return immediately to F and J.', 1),
  ('e1000000-0000-0000-0000-000000000008', 'd1000000-0000-0000-0000-000000000008', 'drill', 'ah ha fad had lag jag glad dash flash salad alfalfa flags', 'First complete real words on the home row! Stay smooth and rhythmic.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- Lessons for Unit 3 (Stage 1)
insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d1000000-0000-0000-0000-000000000009', 'b1000000-0000-0000-0000-000000000003', 'Thumb Spacebar Cadence', 'Tap the spacebar using your preferred thumb after every word.', 'typing', 15, 1, true, 90.0, 12.0),
  ('d1000000-0000-0000-0000-000000000010', 'b1000000-0000-0000-0000-000000000003', 'Home Row Short Words', 'Practice common short words built entirely on the home row.', 'typing', 15, 2, true, 90.0, 14.0),
  ('d1000000-0000-0000-0000-000000000011', 'b1000000-0000-0000-0000-000000000003', 'Rhythmic Repetition', 'Build metronomic typing consistency across varied word lengths.', 'typing', 15, 3, true, 92.0, 14.0),
  ('d1000000-0000-0000-0000-000000000012', 'b1000000-0000-0000-0000-000000000003', 'Continuous Flow', 'Type full sentences restricted to the home row without stopping.', 'typing', 15, 4, true, 92.0, 15.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e1000000-0000-0000-0000-000000000009', 'd1000000-0000-0000-0000-000000000009', 'drill', 'all fall gal hall alas slash flask salad glad fall shall', 'Space with your thumb. Keep fingers poised above home keys.', 1),
  ('e1000000-0000-0000-0000-000000000010', 'd1000000-0000-0000-0000-000000000010', 'drill', 'had a flash glad as a lad salad fall alfalfa dad had glad', 'Focus on accurate keystrokes over raw speed.', 1),
  ('e1000000-0000-0000-0000-000000000011', 'd1000000-0000-0000-0000-000000000011', 'drill', 'glass flag slash flash fall shall flask dash half glad', 'Keep a steady internal beat.', 1),
  ('e1000000-0000-0000-0000-000000000012', 'd1000000-0000-0000-0000-000000000012', 'drill', 'a glad lad had a glass flask all shall fall as a dash', 'Complete the drill smoothly with at least 92% accuracy.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- Lessons for Unit 4 (Stage 1 Milestone)
insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d1000000-0000-0000-0000-000000000013', 'b1000000-0000-0000-0000-000000000004', 'Home Row Benchmark', 'Test your pure home row speed and accuracy.', 'speed', 20, 1, true, 92.0, 16.0),
  ('d1000000-0000-0000-0000-000000000014', 'b1000000-0000-0000-0000-000000000004', 'Zero-Error Gauntlet', 'Finish the entire exercise without a single uncorrected mistake.', 'accuracy', 25, 2, true, 96.0, 14.0),
  ('d1000000-0000-0000-0000-000000000015', 'b1000000-0000-0000-0000-000000000004', 'Home Row Speed Sprint', 'Sprint through home row words against the clock.', 'speed', 25, 3, true, 90.0, 20.0),
  ('d1000000-0000-0000-0000-000000000016', 'b1000000-0000-0000-0000-000000000004', 'Stage 1 Graduation', 'Graduate from Keyboard Fundamentals to unlock Letter Mastery.', 'typing', 35, 4, true, 94.0, 18.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e1000000-0000-0000-0000-000000000013', 'd1000000-0000-0000-0000-000000000013', 'drill', 'glad dad had half a glass flask all lads shall flash a flag', 'Benchmark test. Keep breathing relaxed.', 1),
  ('e1000000-0000-0000-0000-000000000014', 'd1000000-0000-0000-0000-000000000014', 'drill', 'a sad lad had a fall dad shall add half a flask of salad', 'Zero error tolerance. Prioritize accuracy above all.', 1),
  ('e1000000-0000-0000-0000-000000000015', 'd1000000-0000-0000-0000-000000000015', 'drill', 'dash flash salad glass half alfalfa flags flash dash glad', 'Speed burst. Push for 20+ WPM.', 1),
  ('e1000000-0000-0000-0000-000000000016', 'd1000000-0000-0000-0000-000000000016', 'drill', 'all glad lads shall flash a flag as half a flask falls on a glass salad', 'Final exam for Stage 1. Complete with 94%+ accuracy.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- ----------------------------------------------------------------------------
-- 3. STAGE 2 UNITS & LESSONS (Letter Mastery)
-- ----------------------------------------------------------------------------
insert into public.units (id, course_id, title, description, position)
values
  ('b2000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'Top Row Reaches', 'Extend index and middle fingers up to R, U, E, and I.', 1),
  ('b2000000-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'Top Row Outer Keys', 'Extend ring and pinky fingers up to W, O, Q, and P.', 2),
  ('b2000000-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 'Bottom Row Drops', 'Drop fingers down to Z, X, C, V, B, N, M, and commas.', 3),
  ('b2000000-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222', 'Alphabet Mastery Checkpoint', 'Synthesize all 26 letters across top, home, and bottom rows.', 4)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position;

insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d2000000-0000-0000-0000-000000000001', 'b2000000-0000-0000-0000-000000000001', 'R & U Vowel & Consonant', 'Reach up-left for R and up-right for U.', 'typing', 20, 1, true, 90.0, 15.0),
  ('d2000000-0000-0000-0000-000000000002', 'b2000000-0000-0000-0000-000000000001', 'E & I Core Vowels', 'Reach middle fingers up to E and I.', 'typing', 20, 2, true, 90.0, 15.0),
  ('d2000000-0000-0000-0000-000000000003', 'b2000000-0000-0000-0000-000000000002', 'W & O Outer Vowels', 'Reach ring fingers up to W and O.', 'typing', 20, 1, true, 90.0, 16.0),
  ('d2000000-0000-0000-0000-000000000004', 'b2000000-0000-0000-0000-000000000003', 'Bottom Row C, V, M, N', 'Drop index and middle fingers to C, V, M, and N.', 'typing', 20, 1, true, 90.0, 16.0),
  ('d2000000-0000-0000-0000-000000000005', 'b2000000-0000-0000-0000-000000000004', 'Full Alphabet Synthesis', 'The quick brown fox jumps over the lazy dog.', 'typing', 35, 1, true, 94.0, 20.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e2000000-0000-0000-0000-000000000001', 'd2000000-0000-0000-0000-000000000001', 'drill', 'frf juj fur jug jar rug fur jar run jug rug fur jar run', 'Fingers should flick up to R and U and return instantly to F and J.', 1),
  ('e2000000-0000-0000-0000-000000000002', 'd2000000-0000-0000-0000-000000000002', 'drill', 'ded kik die kid red lie ire fed silk like ride field fire', 'E and I are the most frequent vowels. Feel their positions naturally.', 1),
  ('e2000000-0000-0000-0000-000000000003', 'd2000000-0000-0000-0000-000000000003', 'drill', 'sws lol how low who row slow flow owl wool work wood lord', 'Reach ring fingers up to W and O.', 1),
  ('e2000000-0000-0000-0000-000000000004', 'd2000000-0000-0000-0000-000000000004', 'drill', 'can man van vim mob bin ban van cub cabin cave main name', 'Drop fingers softly down to the lower tier.', 1),
  ('e2000000-0000-0000-0000-000000000005', 'd2000000-0000-0000-0000-000000000005', 'drill', 'the quick brown fox jumps over the lazy dog and runs wild', 'The classic pangram covering all 26 letters.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- ----------------------------------------------------------------------------
-- 4. STAGE 3 UNITS & LESSONS (Word Building)
-- ----------------------------------------------------------------------------
insert into public.units (id, course_id, title, description, position)
values
  ('b3000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'Digraph Mastery', 'Master fluid multi-letter finger transitions: TH, HE, IN, ER.', 1),
  ('b3000000-0000-0000-0000-000000000002', '33333333-3333-3333-3333-333333333333', 'Top 50 English Words', 'Type the words that make up half of all printed English.', 2),
  ('b3000000-0000-0000-0000-000000000003', '33333333-3333-3333-3333-333333333333', 'Prefixes and Suffixes', 'Type ING, TION, DIS, UN, PRE without breaking stride.', 3),
  ('b3000000-0000-0000-0000-000000000004', '33333333-3333-3333-3333-333333333333', 'Fluency Milestone', 'Continuous multi-syllable word cascades at speed.', 4)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position;

insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d3000000-0000-0000-0000-000000000001', 'b3000000-0000-0000-0000-000000000001', 'TH, HE, IN Digraphs', 'Connect consecutive letters as single muscle reflexes.', 'typing', 25, 1, true, 92.0, 22.0),
  ('d3000000-0000-0000-0000-000000000002', 'b3000000-0000-0000-0000-000000000002', 'Essential Vocabulary 1', 'the be to of and a in that have i it for not on with he as you do at', 'typing', 25, 1, true, 92.0, 24.0),
  ('d3000000-0000-0000-0000-000000000003', 'b3000000-0000-0000-0000-000000000003', 'Common Endings (-ing, -ed, -ly)', 'rolling, jumped, quickly, safely, flowing, marked, softly', 'typing', 25, 1, true, 93.0, 25.0),
  ('d3000000-0000-0000-0000-000000000004', 'b3000000-0000-0000-0000-000000000004', 'Stage 3 Word Sprint', 'Demonstrate 30 WPM fluidity across common words.', 'speed', 40, 1, true, 94.0, 30.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e3000000-0000-0000-0000-000000000001', 'd3000000-0000-0000-0000-000000000001', 'drill', 'that then them this with there think the other another they', 'Type digraphs in a single continuous movement.', 1),
  ('e3000000-0000-0000-0000-000000000002', 'd3000000-0000-0000-0000-000000000002', 'drill', 'they were there about would make like time just know people into year good', 'High-frequency words drill.', 1),
  ('e3000000-0000-0000-0000-000000000003', 'd3000000-0000-0000-0000-000000000003', 'drill', 'learning thinking building moving walking running deeply clearly warmly', 'Flow through suffixes without stuttering.', 1),
  ('e3000000-0000-0000-0000-000000000004', 'd3000000-0000-0000-0000-000000000004', 'drill', 'every day we learn something new through steady focus and patient practice', 'Sprint test. Push for 30+ WPM.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- ----------------------------------------------------------------------------
-- 5. STAGE 4 UNITS & LESSONS (Sentence Mastery)
-- ----------------------------------------------------------------------------
insert into public.units (id, course_id, title, description, position)
values
  ('b4000000-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444', 'Capitals and Shifts', 'Left and right shift key coordination with opposing hands.', 1),
  ('b4000000-0000-0000-0000-000000000002', '44444444-4444-4444-4444-444444444444', 'Punctuation Cadence', 'Commas, periods, apostrophes, and quotation marks.', 2),
  ('b4000000-0000-0000-0000-000000000003', '44444444-4444-4444-4444-444444444444', 'Conversational Dialogue', 'Natural spoken rhythm with quotes and contractions.', 3),
  ('b4000000-0000-0000-0000-000000000004', '44444444-4444-4444-4444-444444444444', 'Prose Milestone', 'Full paragraphs typed with literary rhythm.', 4)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position;

insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d4000000-0000-0000-0000-000000000001', 'b4000000-0000-0000-0000-000000000001', 'Opposite Shift Rule', 'Use right shift for left keys, left shift for right keys.', 'typing', 30, 1, true, 92.0, 25.0),
  ('d4000000-0000-0000-0000-000000000002', 'b4000000-0000-0000-0000-000000000002', 'Commas & Periods Flow', 'Never pause before punctuation; hit space immediately after.', 'typing', 30, 1, true, 93.0, 28.0),
  ('d4000000-0000-0000-0000-000000000003', 'b4000000-0000-0000-0000-000000000003', 'Quotes and Contractions', 'I''m, don''t, won''t, "Yes," she whispered, "we can."', 'typing', 30, 1, true, 94.0, 30.0),
  ('d4000000-0000-0000-0000-000000000004', 'b4000000-0000-0000-0000-000000000004', 'Stage 4 Prose Benchmark', 'A journey of a thousand miles begins with a single step.', 'typing', 45, 1, true, 95.0, 35.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e4000000-0000-0000-0000-000000000001', 'd4000000-0000-0000-0000-000000000001', 'drill', 'London Paris Tokyo New York Sydney Berlin Rome Cairo Toronto Tokyo', 'Opposite hand holds Shift while target finger strikes.', 1),
  ('e4000000-0000-0000-0000-000000000002', 'd4000000-0000-0000-0000-000000000002', 'drill', 'Patience, persistence, and passion are key. Every master was once a beginner.', 'Space right after commas and periods.', 1),
  ('e4000000-0000-0000-0000-000000000003', 'd4000000-0000-0000-0000-000000000003', 'drill', '"Don''t give up," she said, "because it''s always darkest before dawn."', 'Coordinate quotes and apostrophes cleanly.', 1),
  ('e4000000-0000-0000-0000-000000000004', 'd4000000-0000-0000-0000-000000000004', 'drill', 'The only way to do great work is to love what you do. If you haven''t found it yet, keep looking.', 'Prose benchmark test.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- ----------------------------------------------------------------------------
-- 6. STAGE 5 UNITS & LESSONS (Speed Training)
-- ----------------------------------------------------------------------------
insert into public.units (id, course_id, title, description, position)
values
  ('b5000000-0000-0000-0000-000000000001', '55555555-5555-5555-5555-555555555555', '15-Second Sprints', 'High-adrenaline short bursts to push top-end typing speed.', 1),
  ('b5000000-0000-0000-0000-000000000002', '55555555-5555-5555-5555-555555555555', '30-Second Cadence', 'Maintain high speed without muscle tension.', 2),
  ('b5000000-0000-0000-0000-000000000003', '55555555-5555-5555-5555-555555555555', '60-Second Standard', 'The global typing test benchmark: 1 full minute.', 3),
  ('b5000000-0000-0000-0000-000000000004', '55555555-5555-5555-5555-555555555555', 'Speed Championship', 'Cross the 50 WPM threshold with 95%+ accuracy.', 4)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position;

insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d5000000-0000-0000-0000-000000000001', 'b5000000-0000-0000-0000-000000000001', '15-Second Lightning Burst', 'Push your fingers beyond your comfortable limits.', 'speed', 40, 1, true, 92.0, 40.0),
  ('d5000000-0000-0000-0000-000000000002', 'b5000000-0000-0000-0000-000000000002', '30-Second Tempo Test', 'Hold a steady 45 WPM rhythm.', 'speed', 40, 1, true, 93.0, 45.0),
  ('d5000000-0000-0000-0000-000000000003', 'b5000000-0000-0000-0000-000000000003', '60-Second Endurance', 'Full minute test under pressure.', 'speed', 45, 1, true, 94.0, 50.0),
  ('d5000000-0000-0000-0000-000000000004', 'b5000000-0000-0000-0000-000000000004', 'Stage 5 Velocity Crown', 'Achieve 55+ WPM with tournament accuracy.', 'speed', 60, 1, true, 95.0, 55.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e5000000-0000-0000-0000-000000000001', 'd5000000-0000-0000-0000-000000000001', 'drill', 'quick hands make light work when rhythm is clear and speed flows naturally without hesitation', '15s burst sprint. Push velocity.', 1),
  ('e5000000-0000-0000-0000-000000000002', 'd5000000-0000-0000-0000-000000000002', 'drill', 'great typists do not look at their hands they look ahead to the words that follow in rhythmic sequences', '30s endurance run.', 1),
  ('e5000000-0000-0000-0000-000000000003', 'd5000000-0000-0000-0000-000000000003', 'drill', 'speed is a natural byproduct of accuracy and relaxation whenever you feel tension release your wrists and let the fingers glide', '60s benchmark test.', 1),
  ('e5000000-0000-0000-0000-000000000004', 'd5000000-0000-0000-0000-000000000004', 'drill', 'mastery comes not from forceful strain but through effortless precision repeated until action and thought become one', 'Speed crown trial.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- ----------------------------------------------------------------------------
-- 7. STAGE 6 UNITS & LESSONS (Professional Typing)
-- ----------------------------------------------------------------------------
insert into public.units (id, course_id, title, description, position)
values
  ('b6000000-0000-0000-0000-000000000001', '66666666-6666-6666-6666-666666666666', 'Code Delimiters & Symbols', 'Parentheses, curly braces, square brackets, and angle brackets.', 1),
  ('b6000000-0000-0000-0000-000000000002', '66666666-6666-6666-6666-666666666666', 'JavaScript & TypeScript', 'Functions, arrow syntax, template literals, and async/await.', 2),
  ('b6000000-0000-0000-0000-000000000003', '66666666-6666-6666-6666-666666666666', 'Python & Shell Commands', 'Snake_case, indentation, decorators, CLI flags, and piping.', 3),
  ('b6000000-0000-0000-0000-000000000004', '66666666-6666-6666-6666-666666666666', 'Grandmaster Certification', 'Final trial of professional programming dexterity.', 4)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  position = excluded.position;

insert into public.lessons (id, unit_id, title, description, lesson_type, xp_reward, position, is_published, min_accuracy, min_wpm)
values
  ('d6000000-0000-0000-0000-000000000001', 'b6000000-0000-0000-0000-000000000001', 'Brackets & Operators', '() => { const [x, y] = [10, 20]; }', 'code', 50, 1, true, 92.0, 30.0),
  ('d6000000-0000-0000-0000-000000000002', 'b6000000-0000-0000-0000-000000000002', 'TypeScript Async Functions', 'export async function fetchData<T>(id: string): Promise<T> { ... }', 'code', 50, 1, true, 93.0, 35.0),
  ('d6000000-0000-0000-0000-000000000003', 'b6000000-0000-0000-0000-000000000003', 'Python & Shell Syntax', 'git commit -m "feat: implement typing engine" && pytest -v', 'code', 50, 1, true, 93.0, 35.0),
  ('d6000000-0000-0000-0000-000000000004', 'b6000000-0000-0000-0000-000000000004', 'Grandmaster Graduation', 'Final real-world coding benchmark.', 'code', 100, 1, true, 96.0, 45.0)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  lesson_type = excluded.lesson_type,
  xp_reward = excluded.xp_reward,
  min_accuracy = excluded.min_accuracy,
  min_wpm = excluded.min_wpm;

insert into public.exercises (id, lesson_id, exercise_type, content, instructions, position)
values
  ('e6000000-0000-0000-0000-000000000001', 'd6000000-0000-0000-0000-000000000001', 'drill', 'const calculateTotal = (items: Item[]): number => items.reduce((sum, i) => sum + i.price, 0);', 'Type TypeScript arrow function.', 1),
  ('e6000000-0000-0000-0000-000000000002', 'd6000000-0000-0000-0000-000000000002', 'drill', 'try { const res = await fetch(`/api/user/${userId}`); return await res.json(); } catch (err) {}', 'Async / await syntax drill.', 1),
  ('e6000000-0000-0000-0000-000000000003', 'd6000000-0000-0000-0000-000000000003', 'drill', 'def get_user_stats(user_id: str) -> dict: return {"status": 200, "xp": 1500, "tier": "Gold"}', 'Python typed functions.', 1),
  ('e6000000-0000-0000-0000-000000000004', 'd6000000-0000-0000-0000-000000000004', 'drill', 'export default function TypeQuestApp({ theme = "dark" }: Props): JSX.Element { return <Arena key={theme} />; }', 'The Grandmaster Final Challenge.', 1)
on conflict (id) do update set
  content = excluded.content,
  instructions = excluded.instructions;

-- ----------------------------------------------------------------------------
-- 8. SEED ACHIEVEMENTS
-- ----------------------------------------------------------------------------
insert into public.achievements (id, code, title, description, icon, xp_reward, requirement)
values
  ('a0000000-0000-0000-0000-000000000001', 'FIRST_STEP', 'First Strike', 'Complete your very first typing lesson.', 'Sparkles', 25, '{"type": "lessons", "threshold": 1}'),
  ('a0000000-0000-0000-0000-000000000002', 'STREAK_3', 'On Fire', 'Maintain a 3-day typing streak.', 'Flame', 50, '{"type": "streak", "threshold": 3}'),
  ('a0000000-0000-0000-0000-000000000003', 'STREAK_7', 'Unstoppable Habit', 'Maintain a 7-day typing streak.', 'Zap', 100, '{"type": "streak", "threshold": 7}'),
  ('a0000000-0000-0000-0000-000000000004', 'SPEED_30', 'Fast Fingers', 'Achieve 30+ WPM in any typing test.', 'Award', 50, '{"type": "speed", "threshold": 30}'),
  ('a0000000-0000-0000-0000-000000000005', 'SPEED_60', 'Velocity Demon', 'Achieve 60+ WPM in any typing test.', 'Rocket', 150, '{"type": "speed", "threshold": 60}'),
  ('a0000000-0000-0000-0000-000000000006', 'ACCURACY_100', 'Perfectionist', 'Complete a lesson or test with 100% accuracy.', 'Target', 75, '{"type": "accuracy", "threshold": 100}'),
  ('a0000000-0000-0000-0000-000000000007', 'LESSONS_10', 'Dedicated Learner', 'Complete 10 curriculum lessons.', 'BookOpen', 80, '{"type": "lessons", "threshold": 10}'),
  ('a0000000-0000-0000-0000-000000000008', 'STAGE_1_CLEAR', 'Home Row Hero', 'Complete all lessons in Keyboard Fundamentals.', 'ShieldCheck', 100, '{"type": "stage", "threshold": 1}')
on conflict (code) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  xp_reward = excluded.xp_reward,
  requirement = excluded.requirement;

-- ----------------------------------------------------------------------------
-- 9. SEED DAILY CHALLENGES
-- ----------------------------------------------------------------------------
insert into public.daily_challenges (id, title, description, challenge_type, target_value, xp_reward, active_date)
values
  ('c0000000-0000-0000-0000-000000000001', 'Daily Focus: 5 Minutes Practice', 'Practice for 5 total minutes today across lessons or tests.', 'time', 300, 30, current_date),
  ('c0000000-0000-0000-0000-000000000002', 'Laser Precision: 95% Accuracy', 'Complete any test or lesson with 95% or higher accuracy.', 'accuracy', 95, 30, current_date),
  ('c0000000-0000-0000-0000-000000000003', 'Speed Surge: Hit 40 WPM', 'Achieve at least 40 WPM in any typing session today.', 'wpm', 40, 40, current_date)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  target_value = excluded.target_value,
  xp_reward = excluded.xp_reward,
  active_date = excluded.active_date;
