import { describe, it, expect } from 'vitest';
import {
  TypingSessionSubmitSchema,
  ProfileUpdateSchema,
  calculateLevel,
  getLevelProgress,
  evaluateStreakStatus,
} from '../src';

describe('TYPEQUEST Integration & Security Validation', () => {
  describe('Zod Schema Input Validation & Anti-Tampering', () => {
    it('validates a legitimate typing session submission', () => {
      const validPayload = {
        lesson_id: '11111111-1111-1111-1111-111111111111',
        mode: 'lesson' as const,
        duration_seconds: 45.2,
        correct_chars: 180,
        incorrect_chars: 4,
        wpm: 48.5,
        accuracy: 97.8,
        consistency: 92,
        weak_keys: { p: 2, q: 2 },
        timestamp_ms: Date.now(),
      };

      const result = TypingSessionSubmitSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('rejects physically impossible typing speeds (anti-cheat sanity check)', () => {
      const cheatedPayload = {
        mode: 'timed' as const,
        duration_seconds: 10,
        correct_chars: 1000,
        incorrect_chars: 0,
        wpm: 350, // exceeds human threshold of 300 WPM
        accuracy: 100,
        consistency: 100,
        timestamp_ms: Date.now(),
      };

      const result = TypingSessionSubmitSchema.safeParse(cheatedPayload);
      expect(result.success).toBe(false);
    });

    it('rejects invalid accuracy boundaries', () => {
      const invalidAccuracy = {
        mode: 'timed' as const,
        duration_seconds: 30,
        correct_chars: 100,
        incorrect_chars: 0,
        wpm: 50,
        accuracy: 105, // > 100%
        consistency: 90,
        timestamp_ms: Date.now(),
      };

      const result = TypingSessionSubmitSchema.safeParse(invalidAccuracy);
      expect(result.success).toBe(false);
    });

    it('validates username formatting on profile update', () => {
      expect(ProfileUpdateSchema.safeParse({ username: 'valid_user1' }).success).toBe(true);
      expect(ProfileUpdateSchema.safeParse({ username: 'a' }).success).toBe(false); // too short
      expect(ProfileUpdateSchema.safeParse({ username: 'user name' }).success).toBe(false); // spaces not allowed
    });
  });

  describe('Gamification Progression & Streak State Machine', () => {
    it('accurately advances user levels across exponential XP thresholds', () => {
      expect(calculateLevel(0)).toBe(1);
      expect(calculateLevel(99)).toBe(1);
      expect(calculateLevel(100)).toBe(2);
      expect(calculateLevel(399)).toBe(2);
      expect(calculateLevel(400)).toBe(3);
      expect(calculateLevel(900)).toBe(4);
      expect(calculateLevel(2500)).toBe(6);
      expect(calculateLevel(10000)).toBe(11);
    });

    it('calculates remaining XP and exact percentage to the next level', () => {
      // At 250 XP: Level 2 runs from 100 to 400 XP. 250 is halfway (50%)
      const progress = getLevelProgress(250);
      expect(progress.currentLevel).toBe(2);
      expect(progress.xpIntoLevel).toBe(150);
      expect(progress.xpRemaining).toBe(150);
      expect(progress.progressPercent).toBe(50);
    });

    it('preserves and increments daily streaks on consecutive days', () => {
      // Activity done yesterday, active today
      const yesterday = '2026-11-02';
      const today = '2026-11-03';
      expect(evaluateStreakStatus(yesterday, today)).toBe('active_pending');

      // Activity already completed today
      expect(evaluateStreakStatus(today, today)).toBe('completed_today');

      // Activity missed for 2+ days
      const threeDaysAgo = '2026-10-31';
      expect(evaluateStreakStatus(threeDaysAgo, today)).toBe('streak_lost');
    });
  });
});
