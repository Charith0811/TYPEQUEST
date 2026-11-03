import { z } from 'zod';

export const ProfileUpdateSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username cannot exceed 20 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain alphanumeric characters and underscores'),
  display_name: z.string().max(40, 'Display name cannot exceed 40 characters').optional().nullable(),
  avatar_url: z.string().url('Invalid avatar URL').optional().nullable(),
  daily_goal: z.number().int().min(5).max(120).default(15),
});

export const UserSettingsUpdateSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).default('system'),
  keyboard_layout: z.enum(['qwerty', 'dvorak', 'colemak']).default('qwerty'),
  sound_enabled: z.boolean().default(true),
  sound_profile: z.enum(['mechanical', 'soft', 'beep']).default('mechanical'),
  sound_volume: z.number().min(0).max(1).default(0.5),
  notifications_enabled: z.boolean().default(true),
  caret_style: z.enum(['line', 'block', 'underline']).default('line'),
});

export const TypingSessionSubmitSchema = z.object({
  lesson_id: z.string().uuid().optional().nullable(),
  mode: z.enum(['timed', 'words', 'lesson', 'custom']),
  duration_seconds: z.number().positive().max(3600),
  correct_chars: z.number().int().nonnegative(),
  incorrect_chars: z.number().int().nonnegative(),
  wpm: z.number().nonnegative().max(300), // Human limit sanity check
  accuracy: z.number().min(0).max(100),
  consistency: z.number().min(0).max(100),
  weak_keys: z.record(z.string(), z.number()).optional().nullable(),
  timestamp_ms: z.number().positive(),
});

export const FriendRequestSchema = z.object({
  target_username: z.string().min(3).max(20),
});

export const UserRegistrationSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
});

export const UserLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
